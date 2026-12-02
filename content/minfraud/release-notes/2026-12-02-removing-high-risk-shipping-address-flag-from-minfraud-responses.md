+++
title = 'Removing high-risk shipping address flag from minFraud responses'
date = 2026-12-02T08:31:47-07:00
draft = false
+++

On December 9, 2026, we'll stop returning `shipping_address.is_high_risk` in
minFraud Insights and Factors responses. In minFraud legacy web services,
`shipForward` will never return `Yes`. It will keep returning `No` when we can
parse the shipping address and `NA` when we can't, as it does today. This means
that legacy output will change only for addresses that minFraud flags as high
risk, which will get `No` instead of `Yes`.

We're removing the flag because it rarely applied, and our testing showed that
risk scores don't change without it. Risk scoring for shipping addresses isn't
changing. A shipping address with chargeback reports may still raise the risk of
later transactions that use that address.

**What do you need to do?**

Some responses that include a shipping address already leave the field out, for
example when we can't parse the address, so most integrations already handle a
missing field. If your code reads `shipping_address.is_high_risk` or acts on
`shipForward=Yes`, please update it before December 9. We're marking the field as deprecated in our client APIs. On December 9, we'll remove it from our developer docs.

Custom rules that use the high-risk shipping address condition will stay active,
but the condition will never match. A rule that requires it along with other
conditions will stop firing. A rule that uses it as one of several alternatives
will still fire on the other conditions. You won't be able to add the condition
to a rule or reactivate an inactive rule that uses it. Before December 9, please
check which of your custom rules use the condition and decide whether each one
still does what you need.

If you have questions, please
[contact our support team](https://support.maxmind.com/knowledge-base/submit-a-support-request).
