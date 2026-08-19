import { scrapeAndSaveUrl } from "../services/detailScraper.service.js";
async function test() {
    try {
        const result = await scrapeAndSaveUrl("", "https://sarkariresult.com.cm/upsc-epfo-2026/");
        console.log("TITLE:", result.title);
        console.log("POST DATE:", result.postDate);
        console.log("UPDATE DATE:", result.updateDate);
        console.log("IMAGE URL:", result.imageUrl);
        console.log("SHORT INFO:", result.shortInfo);
        console.log("IMPORTANT DATES:", result.importantDates);
        console.log("APPLICATION FEE:", result.applicationFee);
        console.log("AGE LIMIT:", result.ageLimit);
        console.log("FAQS:", result.faqs);
        console.log("IMPORTANT LINKS:", result.importantLinks);
        console.log("TABLES COUNT:", result.tables?.length || 0);
    }
    catch (err) {
        console.error("ERROR:", err.message || err);
    }
}
test();
//# sourceMappingURL=test_scrape_url.js.map