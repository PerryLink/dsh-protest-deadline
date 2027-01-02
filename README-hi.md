# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन

## अवलोकन

`dsh-protest-deadline` DeepSeek Harness (DSH) के लिए एक ऑफ़लाइन सत्यापन प्लगइन है जो सरकारी खरीद आपत्ति और शिकायत लेज़र (JSON / YAML) की जांच 7 नियमों (`PD-001`–`PD-007`) पर करता है। यह तिथि उपस्थिति, आपत्ति–उत्तर–शिकायत कालक्रम, स्व-घोषित उत्तर समयसीमा (`replyDueAt`), हेडर `project` और अद्वितीय आपत्ति पत्र संख्या की जांच करता है।

> **सीमा सूचना**: वित्त मंत्रालय आदेश संख्या 94 के अनुच्छेद 42 के तहत कार्यदिवस और सार्वजनिक अवकाश हर वर्ष बदलते हैं, इसलिए यह प्लगइन कार्यदिवस की संख्या हार्डकोड नहीं करता। `PD-003` केवल लेज़र के `replyDueAt` से तुलना करता है और `PD-005` डिफ़ॉल्ट रूप से रिक्त होने के कारण `skipped` रहता है। यह केवल लेज़र संगति जांच है, कानूनी सलाह नहीं।

![dsh-protest-deadline टूल कार्ड](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DeepSeek Harness में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. बंडल किए गए नमूने (`samples/quickstart/input/PD-001-unsafe.json`) को चलाएँ:

```bash
node samples/quickstart/run.mjs --json
```

अपेक्षित आउटपुट: `1 issue(s) — error 0, warn 1, info 0` और `skipped: 1`।

![त्वरित शुरुआत आउटपुट](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **तिथि कालक्रम सत्यापन (`PD-001`, `PD-002`, `PD-004`)**: प्रत्येक प्रविष्टि में `raisedAt` या `replyAt` की उपस्थिति और सही क्रम सुनिश्चित करता है।
- **स्व-घोषित समयसीमा तुलना (`PD-003`)**: `replyAt` की तुलना लेज़र के `replyDueAt` से करता है।
- **स्थिति सूची और अद्वितीयता (`PD-005`, `PD-006`, `PD-007`)**: संस्था-विशिष्ट स्थिति `values`, हेडर `project` और अद्वितीय आपत्ति आईडी जांचता है।
- **स्पष्ट गंभीरता और स्किप रिपोर्टिंग**: `warn` व `info` को अलग दर्शाता है और अप्रयुक्त नियमों को `skipped` में दर्ज करता है।

## यह कैसे काम करता है

प्लगइन स्थानीय JSON/YAML लेज़र (या इनलाइन `material`) को ऑफ़लाइन केवल-पठन मोड में पढ़ता है, 7 YAML नियमों का मूल्यांकन करता है और DSH टूल कार्ड में परिणाम लौटाता है।

![dsh-protest-deadline वर्कफ़्लो आरेख](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## कमांड, टूल और UI

यह प्लगइन 1 केवल-पठन टूल पंजीकृत करता है:

| टूल | आवश्यक इनपुट | आउटपुट सारांश |
|---|---|---|
| `protest_deadline` | `file` (स्थानीय JSON/YAML पथ) या `material` (ऑब्जेक्ट) | `issueCount`, गंभीरता विवरण (`error` / `warn` / `info`), निष्कर्ष और `skipped` सूची |

पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## कॉन्फ़िगरेशन

यह डिफ़ॉल्ट रूप से तैयार है। संस्था स्थिति जांच (`PD-005`) या नियम फ़िल्टर के लिए `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` या `timeoutMs` (डिफ़ॉल्ट `120000` ms) कॉन्फ़िगर करें:

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

विस्तृत विकल्प [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []` — कोई नेटवर्क कॉल या फ़ाइल संशोधन नहीं।
- **अवकाश कैलेंडर नहीं**: कार्यदिवस की गणना स्वतः नहीं करता; लेज़र में `replyDueAt` देना आवश्यक है।
- **गैर-कानूनी दायरा**: केवल संरचना और तिथि क्रम जांचता है। सुरक्षा रिपोर्टिंग के लिए [SECURITY.md](SECURITY.md) देखें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **प्लेटफ़ॉर्म**: Windows, macOS, Linux (शुद्ध ESM, शून्य रनटाइम निर्भरताएँ)

## विस्तार और उन्नत उपयोग

- **संस्था स्थिति सूची**: `rules/protest-deadline.yaml` कॉपी करें, `PD-005` के `values` भरें और `rulesFile` से लोड करें।
- **समस्या निवारण**: तिथि और फ़ील्ड मैपिंग के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md) देखें।

## सामान्य प्रश्न

**प्लगइन 7 कार्यदिवसों की समयसीमा स्वतः क्यों नहीं गिनता?**
वार्षिक अवकाश अनुसूची बदलती रहती है, इसलिए `PD-003` लेज़र में दिए गए `replyDueAt` से ही तुलना करता है।

**`PD-005` डिफ़ॉल्ट रूप से स्किप क्यों होता है?**
विभिन्न संस्थाओं में स्थिति लेबल अलग होते हैं, इसलिए `values` डिफ़ॉल्ट रूप से खाली रखा गया है।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

यह `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` और `dsh-tender-matrix` के साथ काम करता है। सभी 99 प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

संस्करण इतिहास [CHANGELOG.md](CHANGELOG.md) में है। लाइसेंस: [Apache-2.0](LICENSE)।
