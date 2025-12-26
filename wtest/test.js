// Import các thư viện cần thiết
const express = require('express');
const app = express();

// Middleware để parse JSON
app.use(express.json());

// API route: Lấy danh sách items
app.get('/api/items', (req, res) => {
  res.json([
    { id: 1, name: 'Item 1' },
    { id: 2, name: 'Item 2' },
    { id: 3, name: 'Item 3' },
  ]);
});

// API route: Lấy thông tin một item
app.get('/api/items/:id', (req, res) => {
  const itemId = parseInt(req.params.id);
  if (itemId === 1) {
    res.json({ id: 1, name: 'Item 1' });
  } else {
    res.status(404).json({ error: 'Item not found' });
  }
});

// API route: Tạo một item mới
app.post('/api/items', (req, res) => {
  const newItem = req.body;
  res.status(201).json({ message: 'Item created successfully', data: newItem });
});

// API route: Xóa một item
app.delete('/api/items/:id', (req, res) => {
  const itemId = parseInt(req.params.id);
  res.json({ message: `Item with id ${itemId} deleted successfully` });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});



