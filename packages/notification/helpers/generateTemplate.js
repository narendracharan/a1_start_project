const puppeteer = require("puppeteer");
const ejs = require("ejs");
const path = require("path");
const fs = require("fs");
const { uploadFileToS3 } = require("common/s3/s3Uploads");

const generateInspectionReportPDF = async (reportData, fileName) => {
  console.log("datas", reportData);

  let browser;
  try {
    const templatesDir = path.join(__dirname, "../Templates");
    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
    }
    const templatePath = path.join(__dirname, "../Templates/report.ejs");
    // fs.writeFileSync(templatePath, templateContent);

    // Render HTML with report data
    const html = await ejs.renderFile(templatePath, {
      data: reportData,
      reports: reportData.reports || [],
    });

    // Launch browser

    browser = await puppeteer.launch({
      headless: "new",
      executablePath: "/usr/bin/google-chrome-stable",
      //executablePath:
      // "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",

        // '--disable-web-security',
        // '--font-render-hinting=none'
      ],
      //  timeout: 120000
    });

    const page = await browser.newPage();

    // Set longer timeout for content loading
    await page.setDefaultNavigationTimeout(120000);
    await page.setDefaultTimeout(120000);

    // Enable request interception to handle images
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      if (request.resourceType() === "image") {
        request.continue();
      } else {
        request.continue();
      }
    });

    await page.setContent(html, {
      waitUntil: "networkidle0",
      timeout: 300000,
    });

    // Wait for all images to load with better error handling
    await page.evaluate(async () => {
      const selectors = Array.from(document.querySelectorAll("img"));
      await Promise.all(
        selectors.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve, reject) => {
            img.addEventListener("load", resolve);
            img.addEventListener("error", resolve); // Don't reject on error
          });
        }),
      );
    });

    // Add a small delay to ensure all content is rendered
    //await page.waitForTimeout(2000);

    // Generate PDF with better formatting
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    await browser.close();

    // Upload to S3
    const s3Key = `Reports/Reports-${fileName}.pdf`;

    const uploadResult = await uploadFileToS3({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: s3Key,
      Body: pdfBuffer,
      ACL: "public-read",
      ContentType: "application/pdf",
      ContentDisposition: "inline",
    });

    return uploadResult.Location;
  } catch (error) {
    console.error("PDF Generation Error:", error);
    if (browser) await browser.close();
    throw error;
  }
};

const generateUserPDF = async (userData, fileName) => {
  let browser;
  try {
    const templatesDir = path.join(__dirname, "../Templates");
    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
    }

    // Create merchant list template path
    const merchantTemplatePath = path.join(__dirname, "../Templates/user.ejs");

    // Render HTML with merchant data
    const html = await ejs.renderFile(merchantTemplatePath, {
      userData: userData,
      generatedDate: new Date().toLocaleDateString(),
      totalMerchants: userData.length,
    });

    // Launch browser
    browser = await puppeteer.launch({
      headless: "new",
      // executablePath:
      //  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      executablePath: "/usr/bin/google-chrome-stable",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
      ],
    });

    const page = await browser.newPage();

    // Set longer timeout for content loading
    await page.setDefaultNavigationTimeout(120000);
    await page.setDefaultTimeout(120000);

    await page.setContent(html, {
      waitUntil: "networkidle0",
      timeout: 300000,
    });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        right: "15mm",
        bottom: "20mm",
        left: "15mm",
      },
    });

    await browser.close();

    // Upload to S3
    const s3Key = `User/User-List-${fileName}.pdf`;

    const uploadResult = await uploadFileToS3({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: s3Key,
      Body: pdfBuffer,
      ACL: "public-read",
      ContentType: "application/pdf",
      ContentDisposition: "inline",
    });

    return uploadResult.Location;
  } catch (error) {
    console.error("Merchant PDF Generation Error:", error);
    if (browser) await browser.close();
    throw error;
  }
};

const generateHTML = (filename, data) => {
  console.log("Generating HTML for:", filename, data);
  const dirPath = path.join(
    // eslint-disable-next-line no-undef
    __dirname.replace("helpers", "Templates"),
    `/${filename}.html`,
  );
  const template = fs.readFileSync(dirPath, "utf8");
  const html = ejs.render(template, data);
  return html;
};

// module.exports = { generateHTML };

module.exports = { generateInspectionReportPDF, generateUserPDF, generateHTML };
