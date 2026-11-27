# LabLens REST API

FastAPI serves generated OpenAPI at `/openapi.json` and interactive docs at `/docs`. The versioned endpoints use camelCase JSON. API clients should accept additional response fields within a version.

## Old-to-new mapping

| Legacy Next.js route | FastAPI route | Response and contract changes |
| --- | --- | --- |
| No equivalent | `GET /health` | 200 with `{"status":"ok"}`. This is a liveness check. |
| `POST /api/upload` | `POST /api/v1/documents/upload` | 201 with `documentId`, `fileSize` and the detected `fileType`. Send multipart field `file`. |
| `POST /api/process-document` | Internal document service | Analysis prepares the image in-process. PNG data and server paths stay inside the backend. |
| `POST /api/analyze-document` | `POST /api/v1/documents/analyze` | Send `documentId` and optional `patientName`, `labName` and `notes`. Returns `report`, `analysis` and `extractedText`. Unavailable dates and values are null. |
| `GET /api/reports` | `GET /api/v1/reports` | Array of saved reports. Optional `offset` and `limit` default to 0 and 25. The maximum page size is 100. |
| `GET /api/reports?historyFor=<id>` | `GET /api/v1/reports/{report_id}/history` | Chart series keyed by `biomarkerId`, with date/value points, numerical direction and nullable percentage change. |
| `POST /api/reports` | `POST /api/v1/reports` | 201 with the stored report. Send a valid ISO report date and finite biomarker values. `patientKey` is an optional UUID. |
| `GET /api/reports/[id]` | `GET /api/v1/reports/{report_id}` | Saved report with biomarkers, metadata and analysis. Missing reports return 404. |
| `DELETE /api/reports/[id]` | `DELETE /api/v1/reports/{report_id}` | 204 with an empty body. PostgreSQL cascades deletion to biomarkers. |
| `POST /api/analyze` | `POST /api/v1/reports/{report_id}/analyze` | Send the identifier in the path. Returns `analysis` and the updated report metadata. |

Uploaded documents expire after 30 minutes and are single-use once processing begins. Upload again after a processing or provider failure. A rate-limited request leaves its upload available for a later attempt. The API verifies JPEG, PNG, GIF and TIFF contents, file size, and image dimensions. For GIF and TIFF, analysis uses the first frame or page.

### Synthetic report example

```json
{
  "reportDate": "2025-04-12",
  "patientKey": "13d87f7f-71c7-4eb7-b7cf-a4ba41e31df8",
  "patientName": "Synthetic Example",
  "labName": "Synthetic Lab",
  "biomarkers": [
    {
      "name": "Synthetic Marker A",
      "value": 12.4,
      "unit": "mg/dL",
      "referenceMin": 0,
      "referenceMax": 10,
      "category": "Synthetic panel"
    }
  ]
}
```

Reuse the same UUID only for reports known to belong to the same patient. Reports without a confirmed key have no historical comparisons. `status` is one of `NORMAL`, `HIGH`, `LOW`, or `UNKNOWN`. Comparison direction is `INCREASED`, `DECREASED`, `UNCHANGED`, or null.

### Errors

Errors use `{"error":"Safe message","code":"category","requestId":"..."}`. Typical codes are 400 for invalid images, 403 for the local-access boundary, 404 for missing resources, 413 for oversized bodies, 422 for invalid inputs, 429 for service limits, 502 for invalid provider responses or provider failures, 503 for missing dependencies or unavailable PostgreSQL, and 504 for AI timeouts. HTTP responses use `Cache-Control: no-store`.
