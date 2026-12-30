/* ==========================================================================
 * CysecIn Cyber Risk Quantification (CRQ) — Published Data Registry
 * Plain ES2018 UMD module (no build step, no dependencies).
 * Browser: window.CYSECIN_CRQ_DATA | Node: module.exports
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CYSECIN_CRQ_DATA = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var URLS = {
    netdiligence2025: 'https://netdiligence.com/cyber-claims-study-2025-report/',
    coalition2026: 'https://www.coalitioninc.com/claims-report/2026',
    coalition2024: 'https://www.coalitioninc.com/claims-report/2024',
    ic3_2025: 'https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf',
    bjs2021: 'https://bjs.ojp.gov/library/publications/victims-identity-theft-2021',
    ibm2025: 'https://www.ibm.com/reports/data-breach',
    ibm2024: 'https://www.ibm.com/reports/data-breach',
    verizon2025: 'https://www.verizon.com/business/resources/reports/dbir/',
    microsoftMddr: 'https://www.microsoft.com/en-us/security/security-insider/microsoft-digital-defense-report',
    census2024: 'https://www.census.gov/programs-surveys/popest.html',
    openFairRT: 'https://publications.opengroup.org/c20b',
    openFairRA: 'https://publications.opengroup.org/c20a',
    nist8286A: 'https://csrc.nist.gov/pubs/ir/8286/a/r1/final',
    nist80030: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final'
  };

  var DATA = {
    meta: {
      version: '2.0.0',
      lastReadDate: '2026-12-02',
      primaryReportReadDate: '2026-11-13',
      currency: 'USD',
      jurisdiction: 'US'
    },

    standards: [
      {
        id: 'open-fair-rt',
        name: 'Open FAIR Risk Taxonomy (O-RT)',
        publisher: 'The Open Group',
        url: URLS.openFairRT
      },
      {
        id: 'open-fair-ra',
        name: 'Open FAIR Risk Analysis (O-RA)',
        publisher: 'The Open Group',
        url: URLS.openFairRA
      },
      {
        id: 'nist-ir-8286a',
        name: 'NIST IR 8286A Rev. 1 (Identifying and Estimating Cybersecurity Risk for Enterprise Risk Management)',
        publisher: 'NIST',
        url: URLS.nist8286A
      },
      {
        id: 'nist-sp-800-30',
        name: 'NIST SP 800-30 Rev. 1 (Guide for Conducting Risk Assessments)',
        publisher: 'NIST',
        url: URLS.nist80030
      }
    ],

    /* ----------------------------------------------------------------------
     * 1. NetDiligence Cyber Claims Study 2025 (10,402 claims, 2020-2024)
     * -------------------------------------------------------------------- */
    netdiligence: {
      byRevenue: {
        under50M: {
          mean: {
            value: 142000,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Cost per claim by revenue, under $50M, n=4,009)',
            url: URLS.netdiligence2025,
            scope: 'US'
          },
          max: {
            value: 10400000,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Largest claim, under $50M, n=4,009)',
            url: URLS.netdiligence2025,
            scope: 'US'
          },
          n: {
            value: 4009,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Claim count, under $50M)',
            url: URLS.netdiligence2025,
            scope: 'US'
          }
        },
        r50Mto300M: {
          mean: {
            value: 374000,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Cost per claim by revenue, $50M to $300M, n=1,775)',
            url: URLS.netdiligence2025,
            scope: 'US'
          },
          max: {
            value: 25000000,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Largest claim, $50M to $300M, n=1,775)',
            url: URLS.netdiligence2025,
            scope: 'US'
          },
          n: {
            value: 1775,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Claim count, $50M to $300M)',
            url: URLS.netdiligence2025,
            scope: 'US'
          }
        },
        r300Mto2B: {
          mean: {
            value: 2000000,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Cost per claim by revenue, $300M to $2B, n=508)',
            url: URLS.netdiligence2025,
            scope: 'US'
          },
          max: {
            value: 108000000,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Largest claim, $300M to $2B, n=508)',
            url: URLS.netdiligence2025,
            scope: 'US'
          },
          n: {
            value: 508,
            src: 'NetDiligence Cyber Claims Study',
            edition: '2025',
            table: 'Table 3 (Claim count, $300M to $2B)',
            url: URLS.netdiligence2025,
            scope: 'US'
          }
        }
      },
      byCause: {
        ransomware: {
          value: 631000,
          n: 2571,
          src: 'NetDiligence Cyber Claims Study',
          edition: '2025',
          table: 'Table 9 (Mean claim cost by cause: Ransomware, n=2,571)',
          url: URLS.netdiligence2025,
          scope: 'US'
        },
        wireTransferFraud: {
          value: 171000,
          n: 438,
          src: 'NetDiligence Cyber Claims Study',
          edition: '2025',
          table: 'Table 9 (Mean claim cost by cause: Wire transfer fraud, n=438)',
          url: URLS.netdiligence2025,
          scope: 'US'
        },
        hacker: {
          value: 135000,
          n: 1191,
          src: 'NetDiligence Cyber Claims Study',
          edition: '2025',
          table: 'Table 9 (Mean claim cost by cause: Hacker, n=1,191)',
          url: URLS.netdiligence2025,
          scope: 'US'
        },
        bec: {
          value: 98000,
          n: 1864,
          src: 'NetDiligence Cyber Claims Study',
          edition: '2025',
          table: 'Table 9 (Mean claim cost by cause: Business email compromise, n=1,864)',
          url: URLS.netdiligence2025,
          scope: 'US'
        },
        theftOfMoney: {
          value: 38000,
          n: 834,
          src: 'NetDiligence Cyber Claims Study',
          edition: '2025',
          table: 'Table 9 (Mean claim cost by cause: Theft of money, n=834)',
          url: URLS.netdiligence2025,
          scope: 'US'
        }
      },
      businessInterruptionMean: {
        value: 1800000,
        src: 'NetDiligence Cyber Claims Study',
        edition: '2025',
        table: 'Business Interruption section (Average cost when business could not operate)',
        url: URLS.netdiligence2025,
        scope: 'US'
      }
    },

    /* ----------------------------------------------------------------------
     * 2. Coalition Cyber Claims Reports (2024 & 2026)
     * -------------------------------------------------------------------- */
    coalition: {
      claimFreqUnder25M: {
        value: 0.0121,
        src: 'Coalition Cyber Claims Report',
        edition: '2026',
        table: 'Claims frequency by revenue band (under $25M)',
        url: URLS.coalition2026,
        scope: 'US',
        verify: true
      },
      claimFreqOver100M: {
        value: 0.0572,
        src: 'Coalition Cyber Claims Report',
        edition: '2026',
        table: 'Claims frequency by revenue band (over $100M)',
        url: URLS.coalition2026,
        scope: 'US',
        verify: true
      },
      noOutOfPocketShare: {
        value: 0.64,
        src: 'Coalition Cyber Claims Report',
        edition: '2026',
        table: 'Closed claims ending with no out-of-pocket loss (insured policyholders)',
        url: URLS.coalition2026,
        scope: 'US'
      },
      rdpExposedMultiplier: {
        value: 2.51,
        src: 'Coalition Cyber Claims Report',
        edition: '2024',
        table: 'Remote Desktop Protocol (RDP) exposed to the internet claim likelihood multiplier',
        url: URLS.coalition2024,
        scope: 'US'
      }
    },

    /* ----------------------------------------------------------------------
     * 3. IBM / Ponemon Cost of a Data Breach Report (2025 & 2024)
     * -------------------------------------------------------------------- */
    ibm: {
      globalMean: {
        value: 4440000,
        src: 'IBM / Ponemon Cost of a Data Breach Report',
        edition: '2025',
        table: 'Executive summary (Global average total cost of a data breach)',
        url: URLS.ibm2025,
        scope: 'Global',
        verify: true
      },
      usMean: {
        value: 10220000,
        src: 'IBM / Ponemon Cost of a Data Breach Report',
        edition: '2025',
        table: 'Average total cost by country/region (United States)',
        url: URLS.ibm2025,
        scope: 'US',
        verify: true
      },
      meanTimeToIdentifyContainDays: {
        value: 241,
        src: 'IBM / Ponemon Cost of a Data Breach Report',
        edition: '2025',
        table: 'Mean time to identify and contain a breach (global)',
        url: URLS.ibm2025,
        scope: 'Global',
        verify: true
      },
      perRecord: {
        customerPII: {
          value: 160,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Per-record cost by data type (Customer PII)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        employeePII: {
          value: 168,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Per-record cost by data type (Employee PII)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        intellectualProperty: {
          value: 178,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Per-record cost by data type (Intellectual Property)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        }
      },
      costCategories: {
        detectionEscalation: {
          value: 1470000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average breach cost by cost center (Detection and escalation)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        lostBusiness: {
          value: 1380000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average breach cost by cost center (Lost business)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        postBreachResponse: {
          value: 1200000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average breach cost by cost center (Post-breach response)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        notification: {
          value: 390000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average breach cost by cost center (Notification)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        }
      },
      costMitigators: {
        globalMean2024Baseline: {
          value: 4880000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2024',
          table: 'Global average total cost of a data breach (baseline for 2024 factor savings)',
          url: URLS.ibm2024,
          scope: 'Global',
          verify: true
        },
        employeeTrainingSavings: {
          value: 258629,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2024',
          table: 'Impact of key security factors on average breach cost (Employee training)',
          url: URLS.ibm2024,
          scope: 'Global',
          verify: true
        },
        irPlanTestingSavings: {
          value: 250000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2024',
          table: 'Impact of key security factors on average breach cost (IR planning and testing)',
          url: URLS.ibm2024,
          scope: 'Global',
          verify: true
        },
        extensiveAiAutomationSavings: {
          value: 1900000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Security AI and automation extensive use vs. no use cost difference',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        }
      },
      byIndustry: {
        healthcare: {
          value: 7420000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Healthcare)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        financial: {
          value: 5560000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Financial)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        industrial: {
          value: 5000000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Industrial)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        energy: {
          value: 4830000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Energy)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        technology: {
          value: 4790000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Technology)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        hospitality: {
          value: 4730000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Hospitality)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        pharmaceuticals: {
          value: 4610000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Pharmaceuticals)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        services: {
          value: 4560000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Services)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        entertainment: {
          value: 4430000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Entertainment)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        media: {
          value: 4220000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Media)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        transportation: {
          value: 3980000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Transportation)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        education: {
          value: 3800000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Education)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        research: {
          value: 3790000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Research)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        communications: {
          value: 3750000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Communications)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        consumer: {
          value: 3720000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Consumer)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        retail: {
          value: 3540000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Retail)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        },
        publicSector: {
          value: 2860000,
          src: 'IBM / Ponemon Cost of a Data Breach Report',
          edition: '2025',
          table: 'Average total cost of a data breach by industry (Public)',
          url: URLS.ibm2025,
          scope: 'Global',
          verify: true
        }
      }
    },

    /* ----------------------------------------------------------------------
     * 4. Verizon Data Breach Investigations Report (DBIR) 2025
     * -------------------------------------------------------------------- */
    verizon: {
      ransomwareShareAll: {
        value: 0.44,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Summary of findings (Ransomware share of all breaches)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      ransomwareShareSmb: {
        value: 0.88,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Organization size analysis (Ransomware share of SMB breaches, <1,000 employees)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      ransomwareShareLarge: {
        value: 0.39,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Organization size analysis (Ransomware share of large org breaches, 1,000+ employees)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      medianRansomPayment: {
        value: 115000,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Ransomware financial impact (Median ransom payment)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      ransomRefusalShare: {
        value: 0.64,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Ransomware financial impact (Share of victim organizations that did not pay)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      socialEngineeringShare: {
        value: 0.22,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Incident classification patterns (Social engineering share of breaches)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      credentialAbuseShare: {
        value: 0.22,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Initial access vectors (Credential abuse share of breaches)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      humanElementShare: {
        value: 0.60,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Summary of findings (Human element share of breaches)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      },
      thirdPartyShare: {
        value: 0.30,
        src: 'Verizon Data Breach Investigations Report (DBIR)',
        edition: '2025',
        table: 'Summary of findings (Third-party involvement in breaches)',
        url: URLS.verizon2025,
        scope: 'Global',
        verify: true
      }
    },

    /* ----------------------------------------------------------------------
     * 5. Microsoft Digital Defense Report (MFA Effect Size)
     * -------------------------------------------------------------------- */
    microsoft: {
      mfaAccountCompromiseReduction: {
        value: 0.992,
        src: 'Microsoft Digital Defense Report / Entra Telemetry',
        edition: '2024',
        table: 'Identity protection (MFA reduction in cloud account compromise risk)',
        url: URLS.microsoftMddr,
        scope: 'Global',
        verify: true
      }
    },

    /* ----------------------------------------------------------------------
     * 6. FBI IC3 Internet Crime Report 2025 (US)
     * -------------------------------------------------------------------- */
    ic3: {
      totalComplaints: {
        value: 1008597,
        src: 'FBI IC3 Internet Crime Report',
        edition: '2025',
        table: 'Executive summary (Total complaints)',
        url: URLS.ic3_2025,
        scope: 'US'
      },
      totalLosses: {
        value: 20877000000,
        src: 'FBI IC3 Internet Crime Report',
        edition: '2025',
        table: 'Executive summary (Total reported losses)',
        url: URLS.ic3_2025,
        scope: 'US'
      },
      bec: {
        losses: {
          value: 3046598558,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (BEC losses)',
          url: URLS.ic3_2025,
          scope: 'US'
        },
        complaints: {
          value: 24768,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (BEC complaints)',
          url: URLS.ic3_2025,
          scope: 'US'
        }
      },
      investmentScam: {
        losses: {
          value: 8648617756,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Investment scam losses)',
          url: URLS.ic3_2025,
          scope: 'US'
        },
        complaints: {
          value: 72984,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Investment scam complaints)',
          url: URLS.ic3_2025,
          scope: 'US'
        }
      },
      techSupportScam: {
        losses: {
          value: 2134675818,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Tech support scam losses)',
          url: URLS.ic3_2025,
          scope: 'US'
        },
        complaints: {
          value: 47794,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Tech support scam complaints)',
          url: URLS.ic3_2025,
          scope: 'US'
        }
      },
      romanceScam: {
        losses: {
          value: 929287469,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Confidence/romance scam losses)',
          url: URLS.ic3_2025,
          scope: 'US'
        },
        complaints: {
          value: 23159,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Confidence/romance scam complaints)',
          url: URLS.ic3_2025,
          scope: 'US'
        }
      },
      govImpersonation: {
        losses: {
          value: 797943193,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Government impersonation losses)',
          url: URLS.ic3_2025,
          scope: 'US'
        },
        complaints: {
          value: 32424,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Crime type summary (Government impersonation complaints)',
          url: URLS.ic3_2025,
          scope: 'US'
        }
      },
      age60Plus: {
        losses: {
          value: 7748000000,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Victims by age group (Age 60+ total losses)',
          url: URLS.ic3_2025,
          scope: 'US'
        },
        complaints: {
          value: 201266,
          src: 'FBI IC3 Internet Crime Report',
          edition: '2025',
          table: 'Victims by age group (Age 60+ total complaints)',
          url: URLS.ic3_2025,
          scope: 'US'
        }
      }
    },

    /* ----------------------------------------------------------------------
     * 7. US Bureau of Justice Statistics (BJS) Victims of Identity Theft 2021
     *    (Released October 2023; latest published edition)
     * -------------------------------------------------------------------- */
    bjs: {
      rateByIncome: {
        under25k: {
          value: 0.074,
          src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
          edition: '2021 (released Oct 2023)',
          table: 'Table 2 (12-month identity theft prevalence, household income under $25,000)',
          url: URLS.bjs2021,
          scope: 'US'
        },
        r25kTo50k: {
          value: 0.071,
          src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
          edition: '2021 (released Oct 2023)',
          table: 'Table 2 (12-month identity theft prevalence, household income $25,000 to $49,999)',
          url: URLS.bjs2021,
          scope: 'US'
        },
        r50kTo100k: {
          value: 0.092,
          src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
          edition: '2021 (released Oct 2023)',
          table: 'Table 2 (12-month identity theft prevalence, household income $50,000 to $99,999)',
          url: URLS.bjs2021,
          scope: 'US'
        },
        r100kTo200k: {
          value: 0.109,
          src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
          edition: '2021 (released Oct 2023)',
          table: 'Table 2 (12-month identity theft prevalence, household income $100,000 to $199,999)',
          url: URLS.bjs2021,
          scope: 'US'
        },
        over200k: {
          value: 0.125,
          src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
          edition: '2021 (released Oct 2023)',
          table: 'Table 2 (12-month identity theft prevalence, household income $200,000 or more)',
          url: URLS.bjs2021,
          scope: 'US'
        }
      },
      shareWithFinancialLoss: {
        value: 0.589,
        src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
        edition: '2021 (released Oct 2023)',
        table: 'Table 5 (Percent of identity theft victims who lost $1 or more)',
        url: URLS.bjs2021,
        scope: 'US'
      },
      meanLoss: {
        value: 1160,
        src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
        edition: '2021 (released Oct 2023)',
        table: 'Table 5 (Mean financial loss among victims losing $1 or more)',
        url: URLS.bjs2021,
        scope: 'US'
      },
      medianLoss: {
        value: 200,
        src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
        edition: '2021 (released Oct 2023)',
        table: 'Table 5 (Median financial loss among victims losing $1 or more)',
        url: URLS.bjs2021,
        scope: 'US'
      },
      emailSocialMisuseRate: {
        value: 0.02,
        src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
        edition: '2021 (released Oct 2023)',
        table: '12-month prevalence of email or social media account misuse (US residents 16+)',
        url: URLS.bjs2021,
        scope: 'US',
        verify: true
      },
      bankAccountMisuseRate: {
        value: 0.03,
        src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
        edition: '2021 (released Oct 2023)',
        table: '12-month prevalence of existing bank account misuse (US residents 16+)',
        url: URLS.bjs2021,
        scope: 'US',
        verify: true
      },
      bankAccountMeanLoss: {
        value: 670,
        src: 'US Bureau of Justice Statistics, Victims of Identity Theft',
        edition: '2021 (released Oct 2023)',
        table: 'Average direct financial loss for existing bank account misuse',
        url: URLS.bjs2021,
        scope: 'US',
        verify: true
      }
    },

    /* ----------------------------------------------------------------------
     * 8. US Census Bureau Population Denominators (for per-adult IC3 rates)
     * -------------------------------------------------------------------- */
    census: {
      usAdults18Plus: {
        value: 267454918,
        src: 'US Census Bureau Vintage 2024 Population Estimates',
        edition: '2024',
        table: 'Resident population age 18 and older',
        url: URLS.census2024,
        scope: 'US',
        verify: true
      },
      usPopulation60Plus: {
        value: 78000000,
        src: 'US Census Bureau ACS S0102 (Population 60 Years and Over)',
        edition: '2024',
        table: 'Approximate US resident population age 60 and older',
        url: URLS.census2024,
        scope: 'US',
        verify: true,
        assumption: true,
        reasoning: 'Used as the denominator for FBI IC3 age 60+ complaint rates because Census Vintage 2024 headline releases report 65+ (61.2M) rather than 60+.'
      }
    },

    /* ----------------------------------------------------------------------
     * 9. Explicit Model Assumptions (labelled assumption: true)
     * -------------------------------------------------------------------- */
    assumptions: {
      freqBand25Mto50M: {
        value: 0.0215,
        src: 'Coalition Cyber Claims Report (interpolated)',
        edition: '2026',
        table: 'Log-linear interpolation between <$25M (1.21%) and >$100M (5.72%)',
        url: URLS.coalition2026,
        scope: 'US',
        assumption: true,
        reasoning: 'Coalition 2026 publishes claim frequency for under $25M and over $100M; intermediate bands are log-linearly interpolated between those two anchor points.'
      },
      freqBand50Mto100M: {
        value: 0.0360,
        src: 'Coalition Cyber Claims Report (interpolated)',
        edition: '2026',
        table: 'Log-linear interpolation between <$25M (1.21%) and >$100M (5.72%)',
        url: URLS.coalition2026,
        scope: 'US',
        assumption: true,
        reasoning: 'Coalition 2026 publishes claim frequency for under $25M and over $100M; intermediate bands are log-linearly interpolated between those two anchor points.'
      },
      freqBand300Mto2B: {
        value: 0.0780,
        src: 'Coalition Cyber Claims Report (extrapolated)',
        edition: '2026',
        table: 'Conservative step-up above >$100M (5.72%) for upper-mid-market enterprises',
        url: URLS.coalition2026,
        scope: 'US',
        assumption: true,
        reasoning: 'Larger enterprises operate more endpoints, subsidiaries, and third-party connections than the $100M threshold, increasing annual claim likelihood above the >$100M floor.'
      },
      freqBandOver2B: {
        value: 0.1100,
        src: 'Coalition Cyber Claims Report (extrapolated)',
        edition: '2026',
        table: 'Conservative step-up above >$100M (5.72%) for >$2B enterprises',
        url: URLS.coalition2026,
        scope: 'US',
        assumption: true,
        reasoning: 'Organizations over $2B revenue have substantially larger attack surfaces and reporting obligations than the $100M cohort.'
      },
      downtimeWeightYes: {
        value: 0.05,
        src: 'Open FAIR Risk Analysis (O-RA) scenario scoping',
        edition: '2020',
        table: 'Business interruption weight when business can operate a full day offline',
        url: URLS.openFairRA,
        scope: 'US',
        assumption: true,
        reasoning: 'A business that can operate for a full day without computers still faces minor recovery friction but avoids immediate revenue halt.'
      },
      downtimeWeightFewHours: {
        value: 0.15,
        src: 'Open FAIR Risk Analysis (O-RA) scenario scoping',
        edition: '2020',
        table: 'Business interruption weight when business can operate a few hours offline',
        url: URLS.openFairRA,
        scope: 'US',
        assumption: true,
        reasoning: 'A business with a few hours of offline tolerance absorbs brief outages but incurs interruption costs during multi-day cyber recovery.'
      },
      downtimeWeightNo: {
        value: 0.25,
        src: 'Open FAIR Risk Analysis (O-RA) scenario scoping',
        edition: '2020',
        table: 'Business interruption weight when business cannot operate without computers',
        url: URLS.openFairRA,
        scope: 'US',
        assumption: true,
        reasoning: 'Computer-dependent operations experience immediate revenue and productivity loss when systems go down.'
      },
      recordBandCaps: {
        under1k: {
          value: 500,
          src: 'IBM / Ponemon Cost of a Data Breach Report (band midpoint)',
          edition: '2025',
          table: 'Representative record exposure for under 1,000 records held',
          url: URLS.ibm2025,
          scope: 'US',
          assumption: true,
          reasoning: 'Uses the midpoint (500 records) of the under-1,000 band to cap per-record breach calculations.'
        },
        r1kTo10k: {
          value: 5000,
          src: 'IBM / Ponemon Cost of a Data Breach Report (band midpoint)',
          edition: '2025',
          table: 'Representative record exposure for 1,000 to 10,000 records held',
          url: URLS.ibm2025,
          scope: 'US',
          assumption: true,
          reasoning: 'Uses 5,000 records as a representative mid-band exposure for organizations holding 1,000 to 10,000 records.'
        },
        r10kTo100k: {
          value: 35000,
          src: 'IBM / Ponemon Cost of a Data Breach Report (band midpoint)',
          edition: '2025',
          table: 'Representative record exposure for 10,000 to 100,000 records held',
          url: URLS.ibm2025,
          scope: 'US',
          assumption: true,
          reasoning: 'Uses 35,000 records (geometric-skewed midpoint) for organizations holding 10,000 to 100,000 records.'
        },
        over100k: {
          value: 100000,
          src: 'IBM / Ponemon Cost of a Data Breach Report (study upper bound)',
          edition: '2025',
          table: 'Representative record exposure for over 100,000 records held',
          url: URLS.ibm2025,
          scope: 'US',
          assumption: true,
          reasoning: 'Caps per-record breach math at 100,000 records to stay within the standard IBM Cost of a Data Breach study range.'
        }
      },
      ic3MedianToMeanRatio: {
        value: 0.20,
        src: 'FBI IC3 Internet Crime Report (lognormal dispersion assumption)',
        edition: '2025',
        table: 'Assumed median-to-mean ratio for heavy-tailed scam losses',
        url: URLS.ic3_2025,
        scope: 'US',
        assumption: true,
        reasoning: 'FBI IC3 publishes total losses and complaint counts (means) but not medians; a 0.20 median-to-mean ratio mirrors BJS identity theft skew (200/1160 = 0.172).'
      },
      unmappedIndustryRatio: {
        value: 1.0,
        src: 'IBM / Ponemon Cost of a Data Breach Report (baseline fallback)',
        edition: '2025',
        table: 'Global average baseline (1.0x) for NAICS sectors without a dedicated IBM sector',
        url: URLS.ibm2025,
        scope: 'Global',
        assumption: true,
        reasoning: 'NAICS sectors not separately broken out by IBM (such as Agriculture, Construction, Real Estate, Wholesale, and Nonprofit) default to the 1.0x cross-industry baseline.'
      }
    },

    /* ----------------------------------------------------------------------
     * 10. Business Industry Sector Catalog (NAICS + Government + Nonprofit)
     *     Maps each plain-English sector to its IBM 2025 industry key or baseline.
     * -------------------------------------------------------------------- */
    industries: [
      { id: 'healthcare', label: 'Healthcare & social assistance', ibmKey: 'healthcare' },
      { id: 'finance', label: 'Finance & insurance', ibmKey: 'financial' },
      { id: 'manufacturing', label: 'Manufacturing', ibmKey: 'industrial' },
      { id: 'energy', label: 'Utilities, mining & energy', ibmKey: 'energy' },
      { id: 'technology', label: 'Software & technology', ibmKey: 'technology' },
      { id: 'hospitality', label: 'Hotels, restaurants & food service', ibmKey: 'hospitality' },
      { id: 'pharma', label: 'Pharmaceuticals & life sciences', ibmKey: 'pharmaceuticals' },
      { id: 'professional', label: 'Professional, legal & accounting services', ibmKey: 'services' },
      { id: 'admin', label: 'Business support & staffing', ibmKey: 'services' },
      { id: 'entertainment', label: 'Arts, entertainment & recreation', ibmKey: 'entertainment' },
      { id: 'media', label: 'Information, publishing & media', ibmKey: 'media' },
      { id: 'transportation', label: 'Transportation & warehousing', ibmKey: 'transportation' },
      { id: 'education', label: 'Education & training', ibmKey: 'education' },
      { id: 'research', label: 'Scientific & technical research', ibmKey: 'research' },
      { id: 'telecom', label: 'Telecommunications', ibmKey: 'communications' },
      { id: 'retail', label: 'Retail trade', ibmKey: 'retail' },
      { id: 'wholesale', label: 'Wholesale trade', ibmKey: null },
      { id: 'construction', label: 'Construction & trades', ibmKey: null },
      { id: 'realestate', label: 'Real estate & property management', ibmKey: null },
      { id: 'agriculture', label: 'Agriculture, forestry & fishing', ibmKey: null },
      { id: 'government', label: 'Government & public sector', ibmKey: 'publicSector' },
      { id: 'nonprofit', label: 'Nonprofit & membership organizations', ibmKey: null }
    ]
  };

  return DATA;
}));
