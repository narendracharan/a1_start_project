exports.calculateAffiliateCommission = function (amount) {
  const percent = ((amount * 10) / 100).toFixed(2);
  return +percent;
};
