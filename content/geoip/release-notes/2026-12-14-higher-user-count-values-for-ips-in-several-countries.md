+++
title = 'Higher user count values for IPs in several countries'
date = 2026-12-14T14:40:36-07:00
draft = false
+++

On Wednesday, December 16, 2026, we will change how we calculate user count for
IP addresses in the United States, the United Kingdom, and Canada. User count
values for IPs in these countries will be higher and closer to the values for
other countries.

More IP addresses that many users share, such as carrier-grade NAT (CGNAT)
addresses, will have a user count of 2 or more. This helps you tell shared IPs
apart from IPs that one household or person uses.

This change will be reflected in the following products and services:

- GeoIP User Count database
- GeoIP Insights web service
- minFraud Insights
- minFraud Factors

This is a non-breaking change. The fields and their value ranges stay the same.
If your rules use a fixed user count threshold, more IPs in these countries
might cross it.

[Learn more about user counts on our Knowledge Base](https://support.maxmind.com/knowledge-base/articles/maxmind-user-context-data#user-counts).
