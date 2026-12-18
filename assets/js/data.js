/*
 * Smart Factory AI Inspector - public showcase sample data.
 * All records below are synthetic and exist only for interface exploration.
 * No dataset image, model weight, private record or live service is used.
 */
window.SFAI_SHOWCASE = (() => {
  "use strict";

  const classes = [
    { id: "crazing", name: "Crazing", color: "#F5B942" },
    { id: "inclusion", name: "Inclusion", color: "#E8A23A" },
    { id: "patches", name: "Patches", color: "#D98C3F" },
    { id: "pitted_surface", name: "Pitted surface", color: "#C97B4A" },
    { id: "rolled_in_scale", name: "Rolled-in scale", color: "#9FB8C9" },
    { id: "scratches", name: "Scratches", color: "#7FB6E8" }
  ];

  const artifacts = [
    { kind: "original", label: "Original image", state: "Sample only" },
    { kind: "annotation", label: "Annotated preview", state: "Sample only" },
    { kind: "json", label: "Detection JSON", state: "Sample only" }
  ];

  const records = [
    {
      id: "INS-1053",
      createdAt: "2026-12-18T09:58:00Z",
      fileName: "synthetic_plate_07.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "PENDING",
      productId: "LOT-2046-C",
      ocr: { status: "TEXT_DETECTED", text: "LOT-2046-C", regions: 1 },
      detections: [
        { classId: "scratches", confidence: 0.63, box: "x 344 · y 122 · 118 × 74" },
        { classId: "patches", confidence: 0.51, box: "x 96 · y 208 · 152 × 96" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: []
    },
    {
      id: "INS-1052",
      createdAt: "2026-12-18T09:31:00Z",
      fileName: "synthetic_plate_06.png",
      processingStatus: "SUCCESS",
      aiStatus: "NO_DEFECT_DETECTED",
      qcStatus: "ACCEPTED",
      productId: null,
      ocr: { status: "NO_TEXT", text: null, regions: 0 },
      detections: [],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "ACCEPTED", at: "2026-12-18T09:37:00Z", reviewer: "Sample reviewer 02", note: "Surface accepted after visual check." }
      ]
    },
    {
      id: "INS-1051",
      createdAt: "2026-12-18T09:04:00Z",
      fileName: "synthetic_plate_05.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "PENDING",
      productId: "BATCH-88-C",
      ocr: { status: "TEXT_DETECTED", text: "BATCH-88-C", regions: 1 },
      detections: [
        { classId: "pitted_surface", confidence: 0.79, box: "x 188 · y 146 · 132 × 104" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: []
    },
    {
      id: "INS-1050",
      createdAt: "2026-12-18T08:47:00Z",
      fileName: "synthetic_plate_04.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "REJECTED",
      productId: null,
      ocr: { status: "DISABLED", text: null, regions: 0 },
      detections: [
        { classId: "inclusion", confidence: 0.88, box: "x 256 · y 184 · 94 × 78" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "REJECTED", at: "2026-12-18T08:55:00Z", reviewer: "Sample reviewer 01", note: "Inclusion confirmed on sample; rejected." }
      ]
    },
    {
      id: "INS-1049",
      createdAt: "2026-12-18T08:22:00Z",
      fileName: "synthetic_plate_03.png",
      processingStatus: "SUCCESS",
      aiStatus: "NO_DEFECT_DETECTED",
      qcStatus: "ACCEPTED",
      productId: "LOT-2044-B",
      ocr: { status: "TEXT_DETECTED", text: "LOT-2044-B", regions: 1 },
      detections: [],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "ACCEPTED", at: "2026-12-18T08:27:00Z", reviewer: "Sample reviewer 02", note: "No visible defect on sample." }
      ]
    },
    {
      id: "INS-1048",
      createdAt: "2026-12-18T08:05:00Z",
      fileName: "synthetic_plate_02.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "PENDING",
      productId: null,
      ocr: { status: "NO_TEXT", text: null, regions: 0 },
      detections: [
        { classId: "rolled_in_scale", confidence: 0.58, box: "x 412 · y 96 · 142 × 86" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: []
    },
    {
      id: "INS-1047",
      createdAt: "2026-12-18T07:41:00Z",
      fileName: "synthetic_plate_01.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "ACCEPTED",
      productId: "LOT-2043-A",
      ocr: { status: "TEXT_DETECTED", text: "LOT-2043-A", regions: 1 },
      detections: [
        { classId: "crazing", confidence: 0.71, box: "x 128 · y 92 · 164 × 112" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "ACCEPTED", at: "2026-12-18T07:49:00Z", reviewer: "Sample reviewer 01", note: "Crazing noted; accepted for sample review." }
      ]
    },
    {
      id: "INS-1046",
      createdAt: "2026-12-18T07:18:00Z",
      fileName: "synthetic_plate_08.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "REJECTED",
      productId: null,
      ocr: { status: "DISABLED", text: null, regions: 0 },
      detections: [
        { classId: "pitted_surface", confidence: 0.91, box: "x 204 · y 116 · 108 × 92" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "REJECTED", at: "2026-12-18T07:25:00Z", reviewer: "Sample reviewer 02", note: "Pitting confirmed on sample; rejected." }
      ]
    },
    {
      id: "INS-1045",
      createdAt: "2026-12-18T06:52:00Z",
      fileName: "synthetic_plate_09.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "PENDING",
      productId: "BATCH-77-B",
      ocr: { status: "TEXT_DETECTED", text: "BATCH-77-B", regions: 1 },
      detections: [
        { classId: "patches", confidence: 0.67, box: "x 288 · y 222 · 124 × 88" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: []
    },
    {
      id: "INS-1044",
      createdAt: "2026-12-18T06:30:00Z",
      fileName: "synthetic_plate_10.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "ACCEPTED",
      productId: null,
      ocr: { status: "NO_TEXT", text: null, regions: 0 },
      detections: [
        { classId: "scratches", confidence: 0.76, box: "x 376 · y 148 · 126 × 68" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "ACCEPTED", at: "2026-12-18T06:38:00Z", reviewer: "Sample reviewer 01", note: "Light scratches noted; sample accepted." }
      ]
    },
    {
      id: "INS-1043",
      createdAt: "2026-12-18T06:11:00Z",
      fileName: "synthetic_plate_11.png",
      processingStatus: "SUCCESS",
      aiStatus: "DEFECT_DETECTED",
      qcStatus: "PENDING",
      productId: "LOT-2041-A",
      ocr: { status: "TEXT_DETECTED", text: "LOT-2041-A", regions: 1 },
      detections: [
        { classId: "crazing", confidence: 0.82, box: "x 118 · y 86 · 154 × 104" },
        { classId: "inclusion", confidence: 0.44, box: "x 392 · y 196 · 76 × 64" }
      ],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: []
    },
    {
      id: "INS-1042",
      createdAt: "2026-12-18T05:55:00Z",
      fileName: "synthetic_plate_12.png",
      processingStatus: "SUCCESS",
      aiStatus: "NO_DEFECT_DETECTED",
      qcStatus: "ACCEPTED",
      productId: null,
      ocr: { status: "DISABLED", text: null, regions: 0 },
      detections: [],
      model: { name: "yolov8s_neu_det_best", version: "8.4.84", device: "CPU", thresholds: "conf 0.25 · IoU 0.30" },
      artifacts,
      reviewHistory: [
        { decision: "ACCEPTED", at: "2026-12-18T06:02:00Z", reviewer: "Sample reviewer 02", note: "No visible defect on sample." }
      ]
    }
  ];

  const evaluation = {
    reference: "Accepted local evaluation",
    protocol: "Full original splits · evaluation conf 0.001 · NMS IoU 0.7",
    service: "Service operating point: conf 0.25 · NMS IoU 0.30 · imgsz 640",
    validation: {
      label: "Full validation",
      images: 360,
      instances: 555,
      precision: 0.45211,
      recall: 0.6285,
      map50: 0.5723,
      map5095: 0.28608
    },
    test: {
      label: "Full test",
      note: "Historically exposed during model selection; not an untouched holdout.",
      images: 180,
      instances: 264,
      precision: 0.48882,
      recall: 0.55914,
      map50: 0.54592,
      map5095: 0.26927
    },
    ocr: {
      cer: 0.0858,
      wer: 0.1176,
      exact: "15 / 18",
      note: "All text-bearing fixtures were synthetic; four real steel images were no-text negatives only."
    },
    limitations: [
      "The test split is not an untouched holdout and label/split uncertainty limits interpretation.",
      "Metrics were measured at conf 0.001 and NMS IoU 0.7, not the service operating point.",
      "No verified normal-product corpus supports a defect-free material claim.",
      "These are detection metrics, not production accuracy, severity or commercial savings."
    ]
  };

  return { classes, records, evaluation };
})();
