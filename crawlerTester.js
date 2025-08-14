const fs = require("fs").promises;
const { promisify } = require("util");
const { exec } = require("child_process");
const { CrawlerEngine } = require("./crawler-with-search/src/CrawlerEngine.js");

const execAsync = promisify(exec);

async function testCrawler(crawlerFilePath) {
  console.log("Running crawler tests...");

  const seedUrl = "https://codequotient.com";
  const targetDirectory = "pages";
  const maxDepth = 1;

  // Step 1: Run reference crawler to generate expected output
  const crawler = new CrawlerEngine(seedUrl, targetDirectory, maxDepth);
  await crawler.start();

  // // Step 2: Compile student's crawler
  // await compileCrawler(crawlerFilePath);

  // Step 3: Run student's crawler
  await runCrawler(crawlerFilePath, seedUrl, targetDirectory, maxDepth);

  // Step 4: Compare keywordIndex.txt
  const keywordFileContent = await fs.readFile(
    `${targetDirectory}/keywordIndex.txt`,
    "utf-8"
  );
  const verifiedKeywordFileContent = await fs.readFile(
    `./crawler-with-search/${targetDirectory}/keywordIndex.txt`,
    "utf-8"
  );

  let resultMessage;
  if (keywordFileContent !== verifiedKeywordFileContent) {
    resultMessage = "Keyword file content does not match expected output.";
  } else {
    resultMessage = "Keyword file content matches expected output.";
  }

  console.log("Crawler tests completed successfully!");
  return resultMessage;
}

async function compileCrawler(crawlerFilePath) {
  try {
    const { stderr } = await execAsync(`g++ ${crawlerFilePath} -o main`);
    if (stderr) {
      console.error(`Compilation stderr: ${stderr}`);
    }
  } catch (error) {
    console.error(`Error compiling crawler: ${error.message}`);
    throw error;
  }
}

async function runCrawler(filepath, seedUrl, targetDirectory, maxDepth) {
  try {
    const { stderr } = await execAsync(
      `${filepath} ${seedUrl} ${targetDirectory} ${maxDepth}`
    );
    if (stderr) {
      console.error(`Crawler stderr: ${stderr}`);
    }
  } catch (error) {
    console.error(`Error running crawler: ${error.message}`);
    throw error;
  }
}

module.exports = { testCrawler };
