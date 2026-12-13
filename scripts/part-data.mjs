/* Verified surface-group maps for the simplified, single-mesh browser exports.
 * Each run uses unsigned LEB128: (length - 1) << 4 | group. Group zero is fixed.
 * Never modify a model without rechecking geometry, group hashes and triangles.
 */
export const partData = {
  "meridian": {
    "glb": "fba76e3df4805b4f37c1e1cd96dc1e94ef9314490084d430f395e1fb94c2161d",
    "ids": "696d084369b2f91a1f6c1c84d1ad202dc9323b0b3810647e3ee1d15fe74d9904",
    "counts": [
      22470,
      13937,
      4528,
      3168
    ],
    "runs": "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",
    "parts": [
      {
        "translate": [
          0,
          0,
          0.13505
        ]
      },
      {
        "translate": [
          0,
          0,
          0.26085
        ]
      },
      {
        "translate": [
          0,
          0,
          0.43475
        ]
      }
    ],
    "preset": [
      63,
      -14
    ],
    "center": [
      0,
      0,
      0.217375
    ],
    "fit": 0.94
  },
  "vela": {
    "glb": "1d1e77fe8975f4a7f4b48228548555494bd61914ca34427054f75e793445e440",
    "ids": "0533334df43d24cc14ad921276dfcc40dfeac6b1b46b0f77428a89cc16593c27",
    "counts": [
      23800,
      3984
    ],
    "runs": "kKUC0RbQkQyR2wPw5wg=",
    "parts": [
      {
        "pivot": [
          0,
          0.02775,
          0
        ],
        "axis": [
          0,
          0,
          1
        ],
        "start": 53,
        "angle": -125
      }
    ]
  },
  "arc": {
    "glb": "fccd95fa3067f70936665185116e4cf7c0dc41ead5c6423506a7cd9dd4af054f",
    "ids": "c6ef288bf206575c77fc7f85b1a59551968fb30e27557f85893d8ee8bdd1d886",
    "counts": [
      2160,
      4258,
      4258,
      1713,
      3562,
      3485
    ],
    "runs": "kYABkoAB8I0Cg9YB8WfyZ/GVAfKVAfGVAfKVAZS9AaW+AfT/AZX1AQ==",
    "parts": [
      {
        "translate": [
          -0.238,
          0,
          0
        ],
        "window": [
          0.62,
          1
        ],
        "ease": true
      },
      {
        "translate": [
          0.238,
          0,
          0
        ],
        "window": [
          0.62,
          1
        ],
        "ease": true
      },
      {
        "translate": [
          0,
          0.089,
          -0.287
        ],
        "window": [
          0.51,
          0.88
        ],
        "ease": true
      },
      {
        "translate": [
          0,
          0.385,
          0.12
        ],
        "window": [
          0.38,
          0.72
        ],
        "ease": true
      },
      {
        "translate": [
          0,
          0.43,
          -0.08
        ],
        "window": [
          0.2,
          0.52
        ],
        "ease": true
      }
    ],
    "preset": [
      36,
      17
    ],
    "center": [
      0,
      0.213,
      -0.064
    ],
    "fit": 0.625,
    "framing": [
      0.13,
      0.575
    ]
  },
  "pull": {
    "glb": "b59964b656b50cf28ae90ab21d3b4ef0e8df198bc3d7d8620e7b5987460bf2a0",
    "ids": "f7b8c7db1a4bbb1d0ff5d02cb1f0e1da6be6fd1e365a51812bba9dc9202e56d2",
    "counts": [
      292,
      20008
    ],
    "runs": "sCTxxBM=",
    "parts": [
      {
        "pivot": [
          0.022342254,
          0.350104711,
          -0.026765422
        ],
        "quats": [
          [
            -0.024800906,
            0.052073218,
            0.061566386,
            0.996435165
          ],
          [
            -0.042840209,
            0.053455297,
            0.027377998,
            0.997275174
          ],
          [
            -0.067112319,
            0.054360576,
            -0.003627562,
            0.996256828
          ],
          [
            -0.096408509,
            0.055457301,
            -0.031225314,
            0.993305027
          ],
          [
            -0.129139677,
            0.057168849,
            -0.055396453,
            0.98842597
          ],
          [
            -0.163464114,
            0.059599958,
            -0.076274633,
            0.981788933
          ],
          [
            -0.197442427,
            0.062515996,
            -0.094095871,
            0.973783433
          ],
          [
            -0.229197562,
            0.065376528,
            -0.109154187,
            0.965028405
          ],
          [
            -0.257053465,
            0.067416899,
            -0.121759593,
            0.956322789
          ],
          [
            -0.279631674,
            0.067763276,
            -0.132194325,
            0.948545694
          ],
          [
            -0.295899093,
            0.065563321,
            -0.140666366,
            0.942527533
          ],
          [
            -0.305171698,
            0.060114309,
            -0.147263557,
            0.938919604
          ],
          [
            -0.307096064,
            0.050973602,
            -0.151918113,
            0.93809098
          ],
          [
            -0.301627904,
            0.038040109,
            -0.154392183,
            0.940072715
          ],
          [
            -0.289027065,
            0.021598123,
            -0.154293939,
            0.944558263
          ],
          [
            -0.269869804,
            0.002315537,
            -0.151127458,
            0.950960279
          ],
          [
            -0.245069459,
            -0.01880887,
            -0.144370362,
            0.958511591
          ],
          [
            -0.215886086,
            -0.040549062,
            -0.1335641,
            0.966390014
          ],
          [
            -0.183901161,
            -0.061597724,
            -0.118397243,
            0.973842025
          ],
          [
            -0.150944874,
            -0.080733672,
            -0.098762229,
            0.980277419
          ],
          [
            -0.118973315,
            -0.096981473,
            -0.074774213,
            0.985316694
          ],
          [
            -0.089909673,
            -0.109732419,
            -0.046753317,
            0.988781691
          ],
          [
            -0.065472946,
            -0.118803464,
            -0.015182762,
            0.990640461
          ],
          [
            -0.047019817,
            -0.124424301,
            0.019338438,
            0.990925729
          ],
          [
            -0.035422411,
            -0.127159461,
            0.056131598,
            0.989659011
          ],
          [
            -0.03099506,
            -0.127784267,
            0.09445592,
            0.986807287
          ],
          [
            -0.033476405,
            -0.127138838,
            0.133511499,
            0.982288063
          ],
          [
            -0.042066019,
            -0.125985578,
            0.172440499,
            0.976023793
          ],
          [
            -0.055510752,
            -0.124890231,
            0.210340559,
            0.96802783
          ],
          [
            -0.072231054,
            -0.124142252,
            0.246298566,
            0.958492815
          ],
          [
            -0.090473056,
            -0.123723246,
            0.279442132,
            0.94784981
          ],
          [
            -0.108467482,
            -0.123325393,
            0.308995038,
            0.936775208
          ],
          [
            -0.124575727,
            -0.122414663,
            0.334318548,
            0.926135361
          ],
          [
            -0.137407094,
            -0.12032713,
            0.3549245,
            0.91688019
          ],
          [
            -0.14589867,
            -0.116382822,
            0.37045452,
            0.909907758
          ],
          [
            -0.149359971,
            -0.11000108,
            0.380636662,
            0.90592891
          ],
          [
            -0.14748989,
            -0.100802712,
            0.385238409,
            0.905360162
          ],
          [
            -0.140376642,
            -0.088688143,
            0.384040445,
            0.908263028
          ],
          [
            -0.128488079,
            -0.073881634,
            0.376847178,
            0.914340496
          ],
          [
            -0.112652302,
            -0.056934237,
            0.363540351,
            0.922987759
          ],
          [
            -0.094023481,
            -0.03867951,
            0.344162166,
            0.933389485
          ],
          [
            -0.074025884,
            -0.020141963,
            0.319003582,
            0.944643557
          ],
          [
            -0.054269981,
            -0.002406315,
            0.28866595,
            0.955887556
          ],
          [
            -0.036442902,
            0.013532878,
            0.254071265,
            0.966403961
          ],
          [
            -0.022181451,
            0.026914319,
            0.216408372,
            0.975679874
          ],
          [
            -0.012941117,
            0.037316501,
            0.177024871,
            0.983413577
          ],
          [
            -0.009875275,
            0.044705968,
            0.137289748,
            0.989472389
          ],
          [
            -0.013735522,
            0.049417611,
            0.098457858,
            0.993818581
          ]
        ]
      }
    ],
    "preset": [
      12,
      6
    ],
    "target": 81
  },
  "vyra": {
    "glb": "7951a575aabc7f2b5187a11aeca4a21f035d4cee310c59c6db8664db01dc06e6",
    "ids": "07209c9feea37e47f9b88c88dc46ec316f374ef07c2c05f036ea194628d8edb6",
    "counts": [
      11741,
      4828,
      2002
    ],
    "runs": "gKcKkvoBsdsEsJQB",
    "parts": [
      {
        "pivot": [
          0,
          0.485404368,
          -0.003155819
        ],
        "axis": [
          1,
          0,
          0
        ],
        "samples": [
          0,
          0.00115141,
          0.004506238,
          0.010167365,
          0.016807178,
          0.023173101,
          0.028974039,
          0.059967902,
          0.124470413,
          0.215475827,
          0.326050758,
          0.451013297,
          0.583796203,
          0.715246439,
          0.835022688,
          0.932284832,
          0.996760368,
          1.019852281,
          1.006676912,
          0.981583178,
          0.925120592,
          0.846613586,
          0.7564556,
          0.661729038,
          0.56590879,
          0.469819695,
          0.373614848,
          0.279132903,
          0.19180572,
          0.121409111,
          0.080840789,
          0.056778394,
          0.041867975,
          0.040020429,
          0.051015075,
          0.070795409,
          0.093001917,
          0.111139618,
          0.120598525,
          0.119863108,
          0.110593632,
          0.096686795,
          0.082760297,
          0.072642379,
          0.06835936,
          0.069866523,
          0.075475022,
          0.08270257
        ]
      },
      {
        "pivot": [
          0,
          0.480867831,
          0.01617357
        ],
        "axis": [
          1,
          0,
          0
        ],
        "samples": [
          0,
          0.000092097,
          0.000233849,
          0.000287088,
          -0.00000508,
          -0.000811782,
          -0.001815717,
          -0.001963364,
          0.024818091,
          0.127184451,
          0.286719084,
          0.48018077,
          0.685440004,
          0.886171758,
          1.073398352,
          1.24017787,
          1.37143445,
          1.437555552,
          1.454258561,
          1.441644549,
          1.403984547,
          1.364918947,
          1.350646377,
          1.369997501,
          1.408184767,
          1.439155221,
          1.445362449,
          1.428542972,
          1.404572487,
          1.389411569,
          1.388646722,
          1.397249699,
          1.406566501,
          1.41114521,
          1.410742879,
          1.408105612,
          1.405862808,
          1.405010581,
          1.405196309,
          1.405685902,
          1.406020284,
          1.406117916,
          1.406084418,
          1.406028986,
          1.405998111,
          1.405991316,
          1.405994534,
          1.405998349
        ]
      }
    ],
    "preset": [
      -25,
      63
    ],
    "target": 36,
    "well": [
      0,
      0.440532544,
      0,
      0.17357002
    ]
  }
};
