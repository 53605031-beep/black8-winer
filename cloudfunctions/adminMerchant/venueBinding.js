/**
 * 审批前核对：申请单上的球房必须是申请人自己提交的那一家。
 * 申请单是客户端写的，venueId 可以被改成别人的球房。
 * 如果不核对归属，通过会把别人的店交给申请人，拒绝会把别人的店下架。
 */
function venueBelongsToApplicant(venue, application) {
  if (!venue || !application) return false;
  const applicant = application.applicantOpenid;
  if (!applicant) return false;
  return venue.ownerOpenid === applicant;
}

// 只有待审核的申请才能通过或拒绝，避免重复处理把已经上线的球房改掉。
function isPendingApplication(application) {
  return Boolean(application && application.status === "pending");
}

module.exports = {
  venueBelongsToApplicant,
  isPendingApplication
};
