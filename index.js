const fs = require("fs").promises;
const { Command } = require("commander");
const prompt = require("prompt-sync")();
const { testBookApi } = require("./crudTester.js");
const { testCrawler } = require("./crawlerTester.js");

const program = new Command();

program.name("tester").description("Tester cli for crawler").version("1.0.0");

program.option("-t, --testname <string>", "crawler or crud", "crawler");
program.option(
  "-f, --fpath <string>",
  "crawler executable file path",
  "./crawler/main"
);
program.option(
  "--vp, --vpath <string>",
  "visited file path",
  "./crawler/visited.txt"
);

program.parse();

async function init() {
  const options = program.opts();

  if (options.testname === "crud") {
    const randomSuffix = Math.floor(Math.random() * 1000000);
    const bookPayload = {
      title: `Test Book ${randomSuffix}`,
      author: `Test Author ${randomSuffix}`,
      year: 2024,
    };
    const hostUrl = prompt("Enter base url:");
    const results = await testBookApi(hostUrl, bookPayload);
    await saveTestResults(results);
  } else {
    const results = await testCrawler(options.fpath, options.vpath);
    await saveTestResults(results);
  }
}

init();

async function saveTestResults(content) {
  await fs.writeFile("testResults.txt", content);
  console.log("Test results saved to testResults.txt");
}
