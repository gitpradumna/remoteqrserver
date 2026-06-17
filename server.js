const express = require("express");
const app= express();

app.use(express.json());

app.post("/api/generate-asset", (req,res)=>{
    const {department, location, status, serialNumber}= req.body;

    if(!serialNumber || !department){
        return res.status(400).json({error: "Missing required fields"});
    }
    console.log(`[CLOUD] Processing asset: ${serialNumber} for ${department}`);
    const safeLoc = encodeURIComponent(location);
    const safeDept = encodeURIComponent(department);
    const safeStatus = encodeURIComponent(status);

    const baseUrl = req.protocol+'://'+req.get('host');
    const realUrl= `${baseUrl}/asset?id=${serialNumber}&dept=${safeDept}&loc=${safeLoc}&status=${safeStatus}`;

    res.json({
        success:true,
        message: "Asset registerd successfully",
        qrPayload: realUrl
    });
});

app.get("/asset", (req,res)=>{
    const {id,dept,loc,status}= req.query;

    let statusColor= '#2e7d32'
    if(status== "Needs Maintenance") statusColor= '#d32f2f';
    if(status== "Decommissioned") statusColor= '#757575'

    const htmlPage = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Asset Details: ${id}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background-color: #f4f7f6;
          display: flex;
          justify-content: center;
          padding: 20px;
          margin: 0;
        }
        .card {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          width: 100%;
          max-width: 400px;
        }
        h1 {
          color: #333;
          font-size: 24px;
          margin-top: 0;
          border-bottom: 2px solid #eee;
          padding-bottom: 10px;
        }
        .data-row {
          margin-bottom: 15px;
        }
        .label {
          font-size: 12px;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .value {
          font-size: 18px;
          color: #222;
          font-weight: 500;
        }
        .status-badge {
          display: inline-block;
          background-color: ${statusColor};
          color: white;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: bold;
          margin-top: 5px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>Asset Information</h1>
        
        <div class="data-row">
          <div class="label">Serial Number</div>
          <div class="value">${id || "Unknown"}</div>
        </div>
        
        <div class="data-row">
          <div class="label">Department</div>
          <div class="value">${dept || "Not Assigned"}</div>
        </div>
        
        <div class="data-row">
          <div class="label">Location</div>
          <div class="value">${loc || "Unknown Location"}</div>
        </div>
        
        <div class="data-row">
          <div class="label">Current Status</div>
          <div class="status-badge">${status || "Unknown"}</div>
        </div>
      </div>
    </body>
    </html>
  `;

  res.send(htmlPage);
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Production server listening on port ${PORT}`);
});