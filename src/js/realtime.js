const socket = io();

const productList = document.getElementById('product-list');
const form = document.getElementById('product-form');
const deleteForm = document.getElementById('delete-form');

function render(products) {
  productList.innerHTML = '';
  products.forEach(p => {
    const li = document.createElement('li');
    li.textContent = `${p.title} - $${p.price} (id: ${p.id})`;
    productList.appendChild(li);
  });
}

socket.on('connect', () => {
  console.log('Conectado al servidor de sockets');
});

socket.on('updateProducts', (products) => {
  render(products);
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const obj = {
    title: fd.get('title'),
    description: fd.get('description'),
    code: fd.get('code'),
    price: Number(fd.get('price')),
    stock: Number(fd.get('stock')),
    category: fd.get('category'),
    thumbnails: fd.get('thumbnails') ? fd.get('thumbnails').split(',').map(s => s.trim()) : []
  };
  socket.emit('newProduct', obj);
  form.reset();
});

deleteForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(deleteForm);
  const id = fd.get('id');
  socket.emit('deleteProduct', id);
  deleteForm.reset();
});
