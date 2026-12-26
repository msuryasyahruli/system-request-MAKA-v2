/* global process, Buffer */
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const url = "http://127.0.0.1:4174";
const executablePath = process.env.CHROME_PATH ?? (process.platform === "win32"
  ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  : "/usr/bin/google-chrome");
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "4174", "--strictPort"], { stdio: "ignore" });
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) { ready = true; break; }
    } catch { /* server starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!ready) throw new Error("Vite did not start");

  browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  let item = {
    id: "request-1", po_number: "PO-100", part_name: "Motor", quantity: 1,
    dimensi_part: "1x2x3", weight: 2, total_cbm: 6, pickup_address: "Jakarta",
    destination_address: "Bekasi", supplier_name: "Supplier", requester_name: "Requester",
    import_documents: "invoice.pdf", shipping_options: "Air", shipment_status: "Waiting",
    pickup_date: "2026-12-26", request_date: "2026-12-25",
  };
  const searches = [];
  let updated = false;
  let created = 0;
  await page.route("https://maka-system-api-v1.vercel.app/**", async (route) => {
    const request = route.request();
    const target = new URL(request.url());
    const json = (data) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(data) });
    if (target.pathname === "/pickup-request" && request.method() === "GET") {
      searches.push(target.searchParams.get("search"));
      return json({ status: "success", message: "OK", data: item ? [item] : [], pagination: { currentPage: 1, limit: 10, totalPage: 1, totalData: item ? 1 : 0 } });
    }
    if (target.pathname === "/pickup-request" && request.method() === "POST") {
      created++;
      await new Promise((resolve) => setTimeout(resolve, 400));
      return json({ status: "success", message: "Created" });
    }
    if (target.pathname === "/pickup-request/request-1" && request.method() === "GET") {
      return json({ status: "success", message: "OK", data: item ? [item] : [] });
    }
    if (target.pathname === "/pickup-request/request-1" && request.method() === "PUT") {
      const payload = request.postDataJSON();
      if (payload.shipment_status !== "Finished") throw new Error("Wrong update payload");
      item = { ...item, shipment_status: "Finished" };
      updated = true;
      return json({ status: "success", message: "Updated" });
    }
    if (target.pathname === "/pickup-request/request-1" && request.method() === "DELETE") {
      item = null;
      return json({ status: "success", message: "Deleted" });
    }
    throw new Error(`Unexpected API call: ${request.method()} ${target.pathname}`);
  });

  await page.goto(`${url}/request`);
  await page.getByText("Request Pickup", { exact: false }).first().waitFor();
  await page.goto(`${url}/request/pickup-part-import`);
  await page.getByRole("heading", { name: "Request Pickup Part Import" }).waitFor();
  for (const [name, value] of Object.entries({
    po_number: "PO-101", part_name: "Motor", quantity: "1", length: "1", width: "2", height: "3",
    weight: "2", total_cbm: "6", pickup_address: "Jakarta", supplier_name: "Supplier",
    requester_name: "Requester", pickup_date: "2026-12-26",
  })) await page.locator(`[name="${name}"]`).fill(value);
  await page.locator('[name="destination_address"]').selectOption({ index: 1 });
  await page.locator('[name="shipping_options"]').selectOption("Air");
  await page.locator('[name="import_documents"]').setInputFiles({ name: "invoice.pdf", mimeType: "application/pdf", buffer: Buffer.from("test") });
  const submit = page.getByRole("button", { name: "Submit Request" });
  await submit.click();
  if (!await submit.isDisabled()) throw new Error("Submit was not locked while pending");
  await page.getByText("Request has submited").waitFor();
  if (created !== 1) throw new Error("Duplicate request was submitted");
  await page.goto(`${url}/request/delivery-part`);
  await page.getByRole("heading", { name: "Request Delivery Part" }).waitFor();
  await page.goto(`${url}/system-request/dashboard`);
  await page.getByText("PO-100").waitFor();
  await page.getByPlaceholder("Search...").fill("Motor");
  await page.waitForTimeout(500);
  if (!searches.includes("Motor")) throw new Error("Search was not requested");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export to Excel" }).click();
  const download = await downloadPromise;
  if (download.suggestedFilename() !== "request-report.xlsx") throw new Error("Export filename changed");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByText("Detail", { exact: true }).click();
  await page.getByRole("dialog").getByText("PO-100").waitFor();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByText("Update", { exact: true }).click();
  await page.getByLabel("Shipment Status:").selectOption("Finished");
  await page.getByRole("button", { name: "Confirm Update" }).click();
  if (!updated) throw new Error("Status update was not sent");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByText("Delete", { exact: true }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByText("No data found.").waitFor();
  await page.goto(`${url}/sparepart/dashboard`);
  await page.getByRole('heading', { name: 'Parts orders' }).waitFor();
  if (!page.url().endsWith('/system-request/parts')) throw new Error('Legacy redirect failed');
  await page.getByRole('button', {name:'Diterima',exact:false}).click();
  await page.getByText('PO-1001', {exact:true}).waitFor();
  if (await page.getByText('PO-1002', {exact:true}).count()) throw new Error('Parts status filter failed');
  await page.getByRole('button',{name:'Detail',exact:true}).first().click();
  await page.getByRole('dialog').waitFor();
  await page.getByRole('dialog').getByRole('button',{name:'Close'}).click();
  for (const width of [1440,1024,768,390]) {
    await page.setViewportSize({width,height:900});
    if (await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth)) throw new Error(`Overflow at ${width}`);
  }
  console.log("Smoke passed: request CRUD, submission lock, search, export, parts migration, redirect, filtering, detail, responsive widths");
} finally {
  await browser?.close();
  server.kill();
}
