const assert = require("assert");
const fs = require("fs");
const path = require("path");
const {
  venueBelongsToApplicant,
  isPendingApplication
} = require("../cloudfunctions/adminMerchant/venueBinding");

const legitApp = {
  applicantOpenid: "owner-a",
  venueId: "venue-a",
  status: "pending"
};
const legitVenue = { ownerOpenid: "owner-a", status: "pending" };

assert.strictEqual(venueBelongsToApplicant(legitVenue, legitApp), true);
assert.strictEqual(isPendingApplication(legitApp), true);

// 申请人把申请单改绑到别人的球房：通过会抢走店铺，拒绝会把别人的店下架。
const forgedApp = {
  applicantOpenid: "attacker",
  venueId: "victim-venue",
  status: "pending"
};
const victimVenue = { ownerOpenid: "victim-owner", status: "active" };
assert.strictEqual(venueBelongsToApplicant(victimVenue, forgedApp), false);

// 种子球房没有 ownerOpenid，不能被一张伪造申请单绑走。
assert.strictEqual(
  venueBelongsToApplicant({ name: "星火台球俱乐部", status: "active" }, forgedApp),
  false
);

assert.strictEqual(venueBelongsToApplicant(null, legitApp), false);
assert.strictEqual(venueBelongsToApplicant(legitVenue, { venueId: "venue-a" }), false);
assert.strictEqual(isPendingApplication({ status: "approved", venueId: "venue-a" }), false);
assert.strictEqual(isPendingApplication({ status: "rejected", venueId: "venue-a" }), false);
assert.strictEqual(isPendingApplication(null), false);

const adminMerchant = fs.readFileSync(
  path.join(__dirname, "../cloudfunctions/adminMerchant/index.js"),
  "utf8"
);
assert(
  adminMerchant.includes("venueBelongsToApplicant(venueBefore.data, app)"),
  "通过和拒绝都必须核对该球房属于申请人"
);
assert(
  adminMerchant.includes("isPendingApplication(app)"),
  "已处理的申请不能再次改球房状态"
);
assert(
  adminMerchant.includes('errMsg: "申请关联的球房不属于该申请人"'),
  "归属不一致时必须拒绝写库"
);

console.log("admin-merchant-binding tests passed");
