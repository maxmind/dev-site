+++
title = 'New phone verification inputs'
date = 2026-10-15T16:00:00Z
draft = false
+++

We have released new inputs for all minFraud web service customers. They
describe whether the end user has verified the billing or shipping phone number.

| new input                                    | description                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `billing/phone_verification_method`          | The method used for the most recent completed verification of the billing phone number: `network`, `delivered_code`, or `other`. [Learn more on our developer portal.](/minfraud/api-documentation/requests/#schema--request--billing__phone_verification_method)   |
| `billing/phone_was_verification_successful`  | Whether the end user has verified that they control this billing phone number, as of the time of the event. [Learn more on our developer portal.](/minfraud/api-documentation/requests/#schema--request--billing__phone_was_verification_successful)                |
| `billing/phone_verification_time`            | The date and time that the end user completed the most recent verification of the billing phone number, if known. [Learn more on our developer portal.](/minfraud/api-documentation/requests/#schema--request--billing__phone_verification_time)                    |
| `shipping/phone_verification_method`         | The method used for the most recent completed verification of the shipping phone number: `network`, `delivered_code`, or `other`. [Learn more on our developer portal.](/minfraud/api-documentation/requests/#schema--request--shipping__phone_verification_method) |
| `shipping/phone_was_verification_successful` | Whether the end user has verified that they control this shipping phone number, as of the time of the event. [Learn more on our developer portal.](/minfraud/api-documentation/requests/#schema--request--shipping__phone_was_verification_successful)              |
| `shipping/phone_verification_time`           | The date and time that the end user completed the most recent verification of the shipping phone number, if known. [Learn more on our developer portal.](/minfraud/api-documentation/requests/#schema--request--shipping__phone_verification_time)                  |
