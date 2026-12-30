# Unauthorized exfiltration from a testing environment

> Source: https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/
> Collected: 2026-12-30
> Published: 2026-12-29

Heather Adkins, VP, Security Engineering; Chris Betz, CISO, Google Cloud.

On December 24 and 25, 2026, Google experienced a cyber intrusion into a standalone cloud testing environment hosting Gemini models. The attacker exploited a vulnerability involving an employee credential to obtain copies of code from versions of two widely available AI models — Gemini 4 Hydrogen and Gemini 4 Carbon.

Our security teams blocked the attacker’s access to the testing environment. There are no signs of model tampering, insider involvement, or unauthorized access to customer, user, or training data. We have seen no indication that the perpetrator accessed our other models — including our unreleased, next-generation offerings. Our products and operations continue to operate normally. We are working with law enforcement to investigate the incident and identify the attacker.

More broadly, we have seen a number of attempts to access, distill, or exfiltrate code of AI models from Google and other AI companies. To counter these attack campaigns, we combine automated detection, anti-distillation sampling, and rapid account enforcement with the layered controls of Google’s Secure AI Framework (SAIF).
