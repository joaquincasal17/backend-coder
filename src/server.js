import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { engine } from 'express-handlebars';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';

import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';
import { ensureDataFiles } from './utils/file.js';
import ProductManager from './managers/ProductManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 8080;

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: '*' }));
app.use(morgan('dev'));

// static
app.use(express.static(path.join(__dirname, 'public')));

// handlebars setup
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// routers
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);

// views routes
const productManager = new ProductManager();

app.get('/', async (req, res) => {
  const products = await productManager.getAll();
  res.render('home', { products });
});

app.get('/realtimeproducts', async (req, res) => {
  const products = await productManager.getAll();
  res.render('realTimeProducts', { products });
});

// health
app.get('/health', (_, res) => res.json({ ok: true }));

// start and socket.io
ensureDataFiles().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });

  const io = new Server(server);
  app.set('io', io);

  io.on('connection', (socket) => {
    console.log('Nuevo cliente conectado', socket.id);

    productManager.getAll().then(list => {
      socket.emit('updateProducts', list);
    }).catch(()=>{});

    socket.on('newProduct', async (product) => {
      try {
        await productManager.create(product);
        const list = await productManager.getAll();
        io.emit('updateProducts', list);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('deleteProduct', async (id) => {
      try {
        await productManager.delete(id);
        const list = await productManager.getAll();
        io.emit('updateProducts', list);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });
  });

}).catch(err => {
  console.error('Error inicializando archivos de datos:', err);
  process.exit(1);
});
