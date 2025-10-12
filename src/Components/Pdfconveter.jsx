import React, { useState, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const Pdfconveter = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [pageImages, setPageImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef();

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    setError("");
    setPdfFile(file);
    setPageImages([]);
  };

  // Handle click on upload area
  const handleUploadClick = () => fileInputRef.current.click();

  // Convert PDF → images
  const convertToImages = async () => {
    if (!pdfFile) {
      setError("No PDF selected!");
      return;
    }

    setLoading(true);
    setError("");
    setProgress("Loading PDF...");
    setPageImages([]);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await pdfjs.getDocument(arrayBuffer).promise;
      const numPages = pdfDoc.numPages;

      setProgress(`Rendering ${numPages} pages...`);
      const newImages = [];

      for (let i = 1; i <= numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport }).promise;
        const dataUrl = canvas.toDataURL("image/png");

        newImages.push({ dataUrl, filename: `page_${i}.png` });
        setProgress(`Rendered page ${i} of ${numPages}`);
      }

      setPageImages(newImages);
      setProgress("All pages rendered successfully!");
    } catch (err) {
      console.error(err);
      setError("Error converting PDF: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Download single image
  const downloadImage = (dataUrl, filename) => {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };

  // Download all images as ZIP
  const downloadAllAsZip = async () => {
    if (pageImages.length === 0) {
      setError("No images to download.");
      return;
    }
    setProgress("Creating ZIP...");
    setLoading(true);

    try {
      const zip = new JSZip();
      for (const { dataUrl, filename } of pageImages) {
        const blob = await fetch(dataUrl).then((r) => r.blob());
        zip.file(filename, blob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const zipName = pdfFile?.name.replace(".pdf", "") || "converted";
      saveAs(zipBlob, `${zipName}_images.zip`);
      setProgress("ZIP ready and downloaded!");
    } catch (err) {
      console.error(err);
      setError("Error creating ZIP: " + err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
     <>
     <div className="app-container">
      <div className="heading">
        <span>
            Convert Your PDF into Images
        </span>
      </div>

      <div className="card">
        {/* Upload area */}
        <div
          className="upload-area"
          onClick={handleUploadClick}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file?.type === "application/pdf") {
              setPdfFile(file);
              setError("");
            } else {
              setError("Please drop a valid PDF file.");
            }
          }}
        >
          <span className="upload-label">
            {pdfFile
              ? `Selected: ${pdfFile.name} (${(pdfFile.size / 1024 / 1024).toFixed(
                  2
                )} MB)`
              : "Click here or drag & drop a PDF file"}
          </span>
          <input
            type="file"
            ref={fileInputRef}
            accept="application/pdf"
            onChange={handleFileChange}
          />
        </div>

        {/* Convert button */}
        <div className="center" style={{ marginTop: "18px" }}>
          <button
            className={`btn btn-primary ${
              loading ? "btn-disabled" : ""
            }`}
            disabled={loading}
            onClick={convertToImages}
          >
            {loading ? "Converting..." : "Convert to Images"}
          </button>
        </div>

        {/* Progress / Error */}
        {progress && !error && (
          <div className="status loading center">{progress}</div>
        )}
        {error && <div className="status error center">{error}</div>}

        {/* Images display */}
        {pageImages.length > 0 && (
          <>
            <div className="download-all">
              <button
                className="btn btn-success"
                onClick={downloadAllAsZip}
                disabled={loading}
              >
                Download All as ZIP
              </button>
            </div>

            <div className="images-container">
              {pageImages.map((img, i) => (
                <div className="image-wrapper" key={i}>
                  <img src={img.dataUrl} alt={`Page ${i + 1}`} />
                  <button
                    className="download-btn"
                    onClick={() => downloadImage(img.dataUrl, img.filename)}
                  >
                    Download Page {i + 1}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
     </> 
  );
};

export default Pdfconveter