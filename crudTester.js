const BASE_URL = "http://localhost:3000/";
const randomSuffix = Math.floor(Math.random() * 1000000); // To ensure uniqueness

const bookPayload = {
  title: `Test Book ${randomSuffix}`,
  author: `Test Author ${randomSuffix}`,
  year: 2024,
};

async function assert(condition, message) {
  if (!condition) throw new Error(`❌ ${message}`);
  else console.log(`✅ ${message}`);
}

async function testBookApi(hostUrl = BASE_URL, bookPayload = bookPayload) {
  let resultLog = ""; // Store all output here

  function log(msg) {
    resultLog += msg + "\n";
    console.log(msg); // optional: still print to console
  }

  function logError(msg) {
    resultLog += "❌ " + msg + "\n";
    console.error(msg); // optional: still print to console
  }

  if (!hostUrl.endsWith("/")) hostUrl += "/books";
  try {
    log("\n🚀 Starting Anti-Hardcoding Book API Test...\n");

    // 1. POST /books → Create unique book
    const createRes = await fetch(hostUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookPayload),
    });
    const created = await createRes.json();
    await assert(
      created.title === bookPayload.title,
      "Created book title matches"
    );
    await assert(
      created.author === bookPayload.author,
      "Created book author matches"
    );
    await assert(
      created.year === bookPayload.year,
      "Created book year matches"
    );
    await assert(typeof created.id === "number", "Book ID is a number");

    const id = created.id;

    // 2. GET /books/:id → Check same data
    const getById = await fetch(`${hostUrl}/${id}`);
    const fetched = await getById.json();
    await assert(fetched.id === id, "Fetched book ID matches");
    await assert(fetched.title === bookPayload.title, "Fetched title matches");
    await assert(
      fetched.author === bookPayload.author,
      "Fetched author matches"
    );
    await assert(fetched.year === bookPayload.year, "Fetched year matches");

    // 3. GET /books → Check that book appears in list
    const getAll = await fetch(hostUrl);
    const allBooks = await getAll.json();
    const exists = allBooks.find((b) => b.id === id);
    await assert(!!exists, "Book is listed in GET /books");

    // 4. PUT /books/:id → Update year only
    const updatedYear = 2025;
    const updateRes = await fetch(`${hostUrl}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ year: updatedYear }),
    });
    const updated = await updateRes.json();
    await assert(updated.year === updatedYear, "Updated year is correct");
    await assert(
      updated.title === bookPayload.title,
      "Title remains unchanged"
    );
    await assert(
      updated.author === bookPayload.author,
      "Author remains unchanged"
    );

    // 5. DELETE /books/:id
    const delRes = await fetch(`${hostUrl}/${id}`, { method: "DELETE" });
    const delMsg = await delRes.json();
    await assert(delRes.status === 200, "Delete returned 200 status");
    log("✅ Delete message: " + JSON.stringify(delMsg));

    // 6. GET /books/:id after delete → Expect 404
    const afterDelete = await fetch(`${hostUrl}/${id}`);
    await assert(
      afterDelete.status === 404,
      "Book no longer exists after deletion"
    );

    log(
      "\n🎉 All tests passed. Server behaves dynamically. No hardcoding detected.\n"
    );

    return resultLog;
  } catch (err) {
    logError(err.message);
    return resultLog + "\n❌ Test failed.\n";
  }
}

module.exports = { testBookApi };
