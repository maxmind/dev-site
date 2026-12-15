+++
title = 'Upcoming change to `is_residential_proxy` field'
date = 2026-12-15T10:24:40-07:00
draft = false
+++

We plan to add a new `is_isp_proxy` field and mark the `is_residential_proxy`
field as deprecated.

We will make this change in two stages:

- On Tuesday, January 26, 2027, in the MMDB databases and the web services.
- On Tuesday, April 27, 2027, in the CSV databases.

For backward compatibility with existing integrations, the
`is_residential_proxy` field will continue to return the same values as the new
`is_isp_proxy` field.

This change will be reflected in the following products and services:

- GeoIP Anonymous IP database
- GeoIP Anonymous Plus database
- GeoIP Insights web service, as `anonymizer/is_isp_proxy`
- minFraud Insights, as `ip_address/anonymizer/is_isp_proxy`
- minFraud Factors, as `ip_address/anonymizer/is_isp_proxy`

In the web services, the new field is in the `anonymizer` object only. It is not
in the `traits` object. If your code reads `is_residential_proxy` from the
`traits` object, read `is_isp_proxy` from the `anonymizer` object instead.

### Why are we making this change?

The `is_residential_proxy` field detects ISP proxies. An ISP proxy uses an IP
address registered to a consumer internet service provider (ISP), but the
traffic usually comes from a server in a data center. The field does not detect
residential proxies, which route traffic through devices on home internet
connections. The `is_isp_proxy` field will return the same data you’ve been
receiving in the deprecated field, but under a name that matches what it
detects.
[Learn more about the difference between ISP proxies and residential proxies on our GeoIP Learning Center.](https://www.maxmind.com/en/geoip/isp-vs-residential-proxies)

### What should you use to detect residential proxies?

Use the residential proxy confidence score, which is a score from 1 to 99 that
gives our percent confidence that the network is an actively used residential
proxy.

The residential proxy confidence score is in these places:

- [GeoIP Residential Proxy database](/geoip/docs/databases/residential-proxy/),
  as `anonymizer_confidence`
- [GeoIP Insights web service](/geoip/docs/web-services/responses/#anonymizer--residential),
  as `anonymizer/residential/confidence`
- [minFraud Insights and minFraud Factors](/minfraud/api-documentation/responses/#ip-address),
  as `ip_address/anonymizer/residential/confidence`

### What do I need to do?

**If you use the CSV databases:** On Tuesday, April 27, 2027, we will add
`is_isp_proxy` as a new column. The new column will be the last column in each
file, so the existing columns do not move. If your code expects a fixed number
of columns, you must update it before April 27, 2027. If you import the CSV
files directly into a database, update the table schema and test the import
before that date.

**If you use the MMDB databases or the web services:** This is a non-breaking
change. The `is_isp_proxy` field will be available on Tuesday, January 26, 2027.
To read it, update your client library. We will release updated client
libraries.

We recommend using `is_isp_proxy`, because its name matches what the field
detects.
