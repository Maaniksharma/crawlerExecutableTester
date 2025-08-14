const express = require("express");
const app = express();
app.use(express.json());

// Mistakenly using a single object instead of array
let books = {
  id: 1,
  title: "Only Book",
  author: "No Author",
  year: 2000,
};

// ❌ Returns single book instead of list
app.get("/books", (req, res) => {
  res.json(books);
});

// ❌ Tries to access object as array
app.get("/books/:id", (req, res) => {
  const book = books[req.params.id];
  if (book) {
    res.json(book);
  } else {
    res.status(404).send("Book not found");
  }
});

// ❌ Ignores body and doesn't generate new ID
app.post("/books", (req, res) => {
  books = req.body; // overwrites existing book
  res.status(201).json(books);
});

// ❌ Doesn't update specific book by ID
app.put("/books/:id", (req, res) => {
  books = { ...books, ...req.body };
  res.json(books);
});

// ❌ Deletes nothing
app.delete("/books/:id", (req, res) => {
  res.json({ message: "Book deleted" }); // no actual deletion
});
console.log("starting server");
app.listen(3000, () => console.log("Running on port 3000"));
