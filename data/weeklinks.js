// The three things a member opens every week, as the exact file for that week rather than the folder above it.
// Today (index.html) picks from these by date, so nobody has to hunt through Drive on a Saturday afternoon.
//
// Edited by hand. Add a line when a new week's document or a new class folder is made in Drive.
//   attribution: keyed by the SATURDAY that ends the week (weeks run Sunday to Saturday). The value is the id of
//                that week's Weekly Attribution Google Doc, the one filled in together 14:45–15:00.
//   recordings:  keyed by the day of the class. The value is the id of that class's folder inside Recordings.
// An id is the long string in the file's address. A week with no line falls back to the folder itself.
// PUBLIC file: ids only. The files themselves open only with an account on the team Drive.
const WEEKLINKS = {
  attributionFolder: "1l9di1k5Wzfzlo0u91fPNSWofR63W896O",
  recordingsFolder: "1XGnGrm9Lifobq7YVxV-f8LZSjyj-zIx4",
  researchFolder: "1oh19UyE4Z8hCrMJJT5z0gYEUjN5zQCrX",
  attribution: {
    "2027-01-02": "12rHOEcGAOnI9wjWxQlxPUKAHXfolol4M2E9Vk6Sp2Yw",
    "2027-01-09": "1ouS__5dN0AS70Zlg8jHJPfL2SW_OLF2-gRkGL48u-cM",
    "2027-01-16": "1bwj6XnjfITU3yMeifObxY-4ijrjEv5cocV1smTDXPS4",
    "2027-01-23": "1Itn4nIX8xESf_x0x9x8v0-qUFz9nKkA3JuORvkTEuYs",
    "2027-01-30": "1RQgCQGu2zvRKXglh7EolmNvcS9kFO8-Htes15KoUzUE",
    "2027-02-06": "1AtbC_8u3Il7x6WxLMQhLDSkN4lYB6ViP21ROIamW72Q"
  },
  recordings: {
    "2026-12-26": "1hxJ6OiarPqvrzEcD8m-pik29PEA6E75i",
    "2027-01-02": "1fbmY88r01YxAVtVlCH3PFHyD50dSvMOD",
    "2027-01-09": "1guI48LTpysXh2tm7Snc1jUNpeGRii4Pb",
    "2027-01-16": "1tqLlogGvGBx4YzEUusNlYViH6bIdo5Mn",
    "2027-01-23": "1JYPmeoCjwtgLM5V5UXuiX60kRa5uh-_G",
    "2027-01-30": "1p81fMSPikyYoHwzQ0lM_Zx3-8oVKtcrN"
  }
};
