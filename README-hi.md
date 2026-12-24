# dsh-protest-deadline

![dsh-protest-deadline tool card](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

**हिन्दी** | [中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

DeepSeek Harness (DSH) के लिए सरकारी खरीद आपत्ति/विरोध समयसीमा जांच प्लगइन, जो वित्त मंत्रालय के आदेश सं. 94 (2018-03-01 से प्रभावी, आदेश सं. 20 को निरस्त करते हुए) और सरकारी खरीद कानून (अनुच्छेद 42 और 17) पर आधारित है।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,516** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-protest-deadline); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## यह क्या हल करता है

खरीद और निविदा टीमों को आपत्ति प्राप्त होने (`raisedAt`), उत्तर (`replyAt`) और देय तिथि (`replyDueAt`) की सटीक निगरानी करनी होती है। `dsh-protest-deadline` `PD-001`–`PD-007` नियमों से JSON/YAML रिकॉर्ड की जांच करता है और संरचित निष्कर्ष लौटाता है।

## इंस्टॉलेशन

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

## त्वरित शुरुआत

![dsh-protest-deadline quickstart](docs/assets/quickstart.png)

अंतर्निहित नमूना चलाएं:

```bash
node samples/quickstart/run.mjs --json
```

`samples/quickstart/input/PD-001-unsafe.json` पर यह `1 issue(s) — error 0, warn 1, info 0` और `skipped: 1` लौटाता है।

## यह कैसे काम करता है

![dsh-protest-deadline flow](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

`protest_deadline` टूल `file` या `material` लेता है, `PD-001`–`PD-007` नियमों का मूल्यांकन करता है और विस्तृत निष्कर्ष, छोड़े गए नियम व सुझाव देता है।

## अंतर्निहित नियम

| नियम | विवरण | मुख्य फ़ील्ड |
| --- | --- | --- |
| `PD-001`–`PD-007` | समयसीमा, `project` हेडर, अद्वितीय विरोध पत्र ID और तिथि संगति जांच | `raisedAt`, `replyAt`, `replyDueAt`, `project` (खाली `values` के साथ `PD-005` डिफ़ॉल्ट रूप से छोड़ दिया जाता है) |

## टूल संदर्भ

| टूल | पैरामीटर | कार्य |
| --- | --- | --- |
| `protest_deadline` | `file` / `material` | सरकारी निविदा आपत्तियों की समयसीमा और मेटाडेटा जांचता है |

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `rulesFile` | — | कस्टम नियम फ़ाइल का पथ |
| `disabledRules` | `[]` | अक्षम नियम IDs |
| `onlyRules` | `[]` | केवल निर्दिष्ट नियम IDs चलाता है |
| `skipNotes` | `false` | सूचनात्मक नोट्स छोड़ता है |
| `timeoutMs` | `120000` | मिलीसेकंड में निष्पादन समय सीमा |

## ज्ञात सीमाएं

- यह केवल रिकॉर्ड की तिथियों और मेटाडेटा की जांच करता है; स्थानीय अवकाशों की गणना या कानूनी सलाह का विकल्प नहीं है।
- `PD-005` का `values` डिफ़ॉल्ट रूप से खाली है और `rulesFile` से कॉन्फ़िगर होने तक छोड़ दिया जाता है।
- त्वरित नमूने में अनुपस्थित वैकल्पिक फ़ील्ड के कारण `skipped: 1` दिखता है।

## संगतता

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- पैकेज मैनेजर: `pnpm@11.7.0`

## अक्सर पूछे जाने वाले प्रश्न

**`PD-005` `skipped` में क्यों दिखता है?**  
इसकी `values` सूची डिफ़ॉल्ट रूप से खाली है; इसे सक्रिय करने के लिए कस्टम `rulesFile` में मान सेट करें।

**यह किस विनियामक ढांचे का संदर्भ लेता है?**  
वित्त मंत्रालय का आदेश सं. 94 (2018-03-01 से प्रभावी, आदेश सं. 20 को निरस्त करते हुए) और सरकारी खरीद कानून, अनुच्छेद 42 और 17।

## पारिस्थितिकी तंत्र

`dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` और `dsh-tender-matrix` से संबंधित। `docs/family.md` में 99 प्लगइनों की सूची देखें।

## लाइसेंस

Apache-2.0
