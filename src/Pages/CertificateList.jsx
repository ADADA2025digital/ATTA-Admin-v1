import React, { useEffect, useState, useRef } from "react";
import "../assets/Styles/Style.css";
import $ from "jquery";
import "datatables.net-dt/css/dataTables.dataTables.min.css";
import "datatables.net-responsive-dt";
import "datatables.net";
import "bootstrap-icons/font/bootstrap-icons.css";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { certificateAPI } from "../api";
import html2pdf from "html2pdf.js";
import InputField from "../Components/InputField";
import title from "../assets/Images/logo1.png";

// Helper function to format date as DD/MM/YYYY
const formatDateDDMMYYYY = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// Certificate Template Component (Single Source of Truth)
const CertificateTemplate = ({
  certificateData,
  isPreview = false,
  pdfRef = null,
  forPDF = false,
}) => {
const safeData = {
  full_name: certificateData?.full_name || "RECIPIENT NAME",
  CPD_activity_title:
    certificateData?.CPD_activity_title || "CPD ACTIVITY TITLE",
  CPD_activity_code: certificateData?.CPD_activity_code || "",  // Empty string instead of "CODE"
  date_of_CPD_activity: certificateData?.date_of_CPD_activity,
  no_CPD_hours_points: certificateData?.no_CPD_hours_points || "0",
};

  return (
    <div
      className="certificate-outer-border overflow-hidden text-dark w-100 p-1 bg-white position-relative"
      ref={pdfRef}
      style={
        forPDF
          ? {
              width: "794px",
              height: "1123px",
              boxSizing: "border-box",
            }
          : {}
      }
    >
      <div className="certificate-inner-border bg-white p-2 h-100 d-flex flex-column">
        {/* Header Section */}
        <div className="header-section text-center pt-4 px-3">
          <h1 className="certificate-title display-5 fw-bold mb-2">
            CERTIFICATE
          </h1>
          <div className="certificate-subtitle text-dark fs-4 fw-bold lh-2">
            <div>CONTINUING PROFESSIONAL</div>
            <div>DEVELOPMENT</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="content-section text-center px-4 flex-grow-1 d-flex flex-column justify-content-center">
          <p className="fs-5">ATAA certifies that</p>

          <h2 className="recipient-name fw-bold text-uppercase text-center my-3 text-dark">
            {safeData.full_name}
          </h2>

          <p className="fs-5 mt-1">
            the above named has completed <br /> in the following CPD activity
          </p>

       {/* // In the CertificateTemplate component, update this part: */}
<div className="activity-box my-4 py-4 mx-auto">
  <div className="activity-title fw-bold text-uppercase lh-2">
    {safeData.CPD_activity_title}
  </div>
  {safeData.CPD_activity_code && safeData.CPD_activity_code !== "CODE" && (
    <div className="activity-code fs-5 fst-italic mt-1 ">
      ({safeData.CPD_activity_code})
    </div>
  )}
</div>

          <div className="provider-info mt-5">
            <div className="fw-bold fs-5">CPD Provider Organisation</div>
            <div className="fw-bold fs-4">
              Australian Tamil Accountants Association
            </div>
            <div className="fs-5">INC: 2500169</div>
          </div>

          <p className="initiative-text mt-4 lh-2 fs-5">
            An initiative to increase standards of CPD <br />
            provision to accounting professionals in relevant market <br />{" "}
            sectors
          </p>

          <div className="details-section text-end mt-4">
            <div className="py-1">
              <span className="fw-bold">Date of CPD Activity: </span>
              <span>
                {safeData.date_of_CPD_activity
                  ? formatDateDDMMYYYY(safeData.date_of_CPD_activity)
                  : "DATE NOT SET"}
              </span>
            </div>
            <div className="py-1">
              <span className="fw-bold">CPD Hours: </span>
              <span>{safeData.no_CPD_hours_points} points</span>
            </div>

            {/* Footer */}
            <div className="footer-section pt-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="logo-container">
                  <img
                    src={title}
                    alt="ATAA Logo"
                    className="certificate-logo"
                    onError={(e) => {
                      console.error("Failed to load logo image");
                      e.target.style.display = "none";
                    }}
                  />
                </div>
                <div className="footer-text text-end flex-grow-1">
                  58 Toongabbie Road, Toongabbie NSW 2146 <br />
                  email:{" "}
                  <a
                    href="mailto:info@tamilaccountants.org.au"
                    className="footer-link text-decoration-none text-dark"
                  >
                    info@tamilaccountants.org.au
                  </a>{" "}
                  <br /> web:{" "}
                  <a
                    href="https://tamilaccountants.org.au"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link text-decoration-none text-dark"
                  >
                    tamilaccountants.org.au
                  </a>
                  <br />
                  ABN: 22 914 842 134
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Certificate PDF Template Generator
const CertificatePDFTemplate = {
  generateCertificatePDF: async (certificateData, certificateElement) => {
    try {
      const options = {
        margin: 0, // Remove extra space
        filename: `CPD_Certificate_${
          certificateData.full_name?.replace(/\s+/g, "_") || "certificate"
        }.pdf`,
        image: { type: "jpeg", quality: 1 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794, // A4 width in px (for 96dpi)
          windowHeight: 1123, // A4 height in px
        },
        jsPDF: {
          unit: "px", // use px for exact pixel mapping
          format: [794, 1123], // exact A4 dimensions
          orientation: "portrait",
        },
      };
      const pdfResult = await html2pdf()
        .set(options)
        .from(certificateElement)
        .outputPdf("blob");

      const pdfUrl = URL.createObjectURL(pdfResult);
      const fileName = `CPD_Certificate_${
        certificateData.full_name?.replace(/\s+/g, "_") || "certificate"
      }_${certificateData.id || "cert"}.pdf`;

      return {
        blob: pdfResult,
        url: pdfUrl,
        fileName: fileName,
      };
    } catch (error) {
      throw new Error("Failed to generate certificate PDF: " + error.message);
    }
  },

  blobToFile: (blob, fileName) => {
    return new File([blob], fileName, { type: blob.type });
  },
};

// Certificate Preview Modal
const CertificatePreviewModal = ({
  show,
  onHide,
  certificateData,
  onGeneratePDF,
}) => {
  const certificateRef = useRef(null);

  if (!certificateData) return null;

  const handleDownloadPDF = async () => {
    if (certificateRef.current) {
      try {
        await onGeneratePDF(certificateData, certificateRef.current);
      } catch (error) {
        console.error("PDF generation failed:", error);
      }
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" fullscreen="md-down" centered>
      <Modal.Header closeButton>
        <Modal.Title>Certificate Preview</Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0 d-flex justify-content-center align-items-center">
        <div
          className=" certificate-modal-container"
          style={{
            width: "794px",
            height: "1100px",
            maxWidth: "100%",
            maxHeight: "100%",
            overflow: "auto",
          }}
        >
          <CertificateTemplate
            certificateData={certificateData}
            isPreview={true}
            pdfRef={certificateRef}
          />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
        <Button variant="primary" onClick={handleDownloadPDF}>
          <i className="bi bi-download me-2"></i>
          Download PDF
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

// Hidden Certificate Renderer for PDF Generation
const HiddenCertificateRenderer = ({ certificateData, onRendered }) => {
  const certificateRef = useRef(null);

  useEffect(() => {
    if (certificateRef.current && onRendered) {
      // Give React time to complete rendering
      setTimeout(() => {
        onRendered(certificateRef.current);
      }, 100);
    }
  }, [certificateRef.current, onRendered]);

  return (
    <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
      <CertificateTemplate
        certificateData={certificateData}
        forPDF={true}
        pdfRef={certificateRef}
      />
    </div>
  );
};

// Main Certificate List Component
const CertificateList = () => {
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewCertificate, setPreviewCertificate] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [generatingCertificateId, setGeneratingCertificateId] = useState(null);
  const [hiddenRenderer, setHiddenRenderer] = useState(null);

  const [formData, setFormData] = useState({
    full_name: "",
    CPD_activity_title: "",
    CPD_activity_code: null, // Keep as empty string
    date_of_CPD_activity: "",
    no_CPD_hours_points: "",
    certificate_state: "Generate",
  });

  // Function to reorder IDs after deletion
  const reorderCertificateIds = (certificates) => {
    return certificates.map((certificate, index) => ({
      ...certificate,
      displayId: index + 1,
    }));
  };

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await certificateAPI.getAll();

      if (result.success) {
        const certificates = result.data.certificates || [];
        const reorderedCertificates = reorderCertificateIds(certificates);
        setData(reorderedCertificates);
      } else {
        setError(result.error || "Failed to fetch certificates");
      }
    } catch (err) {
      setError("Network error occurred while fetching certificates");
      console.error("Fetch certificates error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleGeneratePDF = async (certificateData, element = null) => {
    try {
      setGeneratingPdf(true);
      setGeneratingCertificateId(certificateData.id);

      if (!certificateData) {
        setError("Certificate data not found");
        return;
      }

      let certificateElement = element;

      if (!certificateElement) {
        // Use the hidden renderer approach
        await new Promise((resolve) => {
          const renderer = (
            <HiddenCertificateRenderer
              certificateData={certificateData}
              onRendered={(element) => {
                certificateElement = element;
                resolve();
              }}
            />
          );
          setHiddenRenderer(renderer);
        });

        // Clean up the hidden renderer
        setHiddenRenderer(null);
      }

      if (!certificateElement) {
        throw new Error("Failed to render certificate for PDF generation");
      }

      const pdfResult = await CertificatePDFTemplate.generateCertificatePDF(
        certificateData,
        certificateElement
      );

      if (!element) {
        const pdfFile = CertificatePDFTemplate.blobToFile(
          pdfResult.blob,
          pdfResult.fileName
        );

        const formData = new FormData();
        formData.append("certificate_file", pdfFile);

        const updateResult = await certificateAPI.markAsGenerated(
          certificateData.id,
          formData
        );

        if (updateResult.success) {
          await fetchCertificates();
        } else {
          throw new Error(updateResult.error || "Failed to upload certificate");
        }
      }

      window.open(pdfResult.url, "_blank");
      setError("");
    } catch (error) {
      setError("Failed to generate PDF: " + error.message);
      console.error("PDF generation error:", error);
    } finally {
      setGeneratingPdf(false);
      setGeneratingCertificateId(null);
    }
  };

  const handleManualGeneratePDF = async (certificateId) => {
    const certificate = data.find((item) => item.id === certificateId);
    if (certificate) {
      await handleGeneratePDF(certificate);
    }
  };

  const handlePreviewCertificate = (certificateId) => {
    const certificate = data.find((item) => item.id === certificateId);
    if (certificate) {
      setPreviewCertificate(certificate);
      setShowPreviewModal(true);
    }
  };

  useEffect(() => {
    if (data.length > 0 && !loading) {
      if ($.fn.DataTable.isDataTable("#certificateTable")) {
        $("#certificateTable").DataTable().destroy();
      }

      try {
        const table = $("#certificateTable").DataTable({
          data: data,
          columns: [
            {
              title: "ID",
              data: "displayId",
              render: function (data, type, row) {
                return data || row.id;
              },
            },
            { title: "Full Name", data: "full_name" },
            { title: "CPD Activity Title", data: "CPD_activity_title" },
            { title: "CPD Activity Code", data: "CPD_activity_code" },
            {
              title: "Activity Date",
              data: "date_of_CPD_activity",
              render: function (data) {
                return data ? new Date(data).toLocaleDateString() : "N/A";
              },
            },
            { title: "CPD Hours", data: "no_CPD_hours_points" },
            {
              title: "Status",
              data: "certificate_state",
              render: function (data, type, row) {
                const badgeClass =
                  data === "Generated"
                    ? "bg-success"
                    : data === "Regenerate"
                    ? "bg-warning"
                    : "bg-secondary";
                return `<span class="badge ${badgeClass}">${data}</span>`;
              },
            },
            {
              title: "Certificate",
              data: "certificate_url",
              render: function (data, type, row) {
                // Show generating indicator ONLY in certificate column
                if (generatingCertificateId === row.id && generatingPdf) {
                  return `
                    <div class="d-flex align-items-center justify-content-center text-info">
                      <div class="spinner-border spinner-border-sm me-2" role="status"></div>
                      <small>Generating...</small>
                    </div>
                  `;
                }

                if (data && row.certificate_state === "Generated") {
                  return `
                    <div class="btn-group">
                      <a href="${data}" target="_blank" class="btn btn-sm btn-primary me-1">
                        <i class="bi bi-eye"></i> View
                      </a>
                      <a href="${data}" download class="btn btn-sm btn-success">
                        <i class="bi bi-download"></i> Download
                      </a>
                    </div>
                  `;
                }
                return `
                  <div class="btn-group">
                    <button class="btn btn-sm btn-outline-info preview-certificate-btn me-1" data-id="${row.id}" title="Preview Certificate">
                      <i class="bi bi-eye"></i> Preview
                    </button>
                    <button class="btn btn-sm btn-warning generate-pdf-btn" data-id="${row.id}" title="Generate Certificate">
                      <i class="bi bi-file-earmark-check"></i> Generate
                    </button>
                  </div>
                `;
              },
            },
            {
              title: "Actions",
              data: null,
              render: function (data, type, row) {
                return `
                  <div class="d-flex justify-content-center">
                    <i class="bi bi-pencil-square edit-icon" data-id="${row.id}" style="cursor: pointer; color: green; margin-right: 15px; font-size: 1.2rem;" title="Edit"></i>
                  </div>
                `;
              },
              orderable: false,
              className: "text-center",
            },
          ],
          responsive: true,
          pageLength: 10,
          language: {
            search: "Search certificates:",
          },
          order: [[0, "asc"]],
          createdRow: function (row, data, dataIndex) {
            $(row).attr("data-certificate-id", data.id);
          },
        });

        $("#certificateTable tbody").on("click", ".edit-icon", function () {
          const id = $(this).data("id");
          const rowData = data.find((item) => item.id === id);
          setSelectedId(id);
          setFormData({
            full_name: rowData.full_name || "",
            CPD_activity_title: rowData.CPD_activity_title || "",
            CPD_activity_code: rowData.CPD_activity_code || "",
            date_of_CPD_activity: rowData.date_of_CPD_activity
              ? rowData.date_of_CPD_activity.split("T")[0]
              : "",
            no_CPD_hours_points: rowData.no_CPD_hours_points || "",
            certificate_state: rowData.certificate_state || "Generate",
          });
          setEditMode(true);
          setShowModal(true);
        });

        $("#certificateTable tbody").on("click", ".delete-icon", function () {
          const id = $(this).data("id");
          setSelectedId(id);
          setEditMode(false);
          setShowModal(true);
        });

        $("#certificateTable tbody").on(
          "click",
          ".generate-pdf-btn",
          function () {
            const id = $(this).data("id");
            handleManualGeneratePDF(id);
          }
        );

        $("#certificateTable tbody").on(
          "click",
          ".preview-certificate-btn",
          function () {
            const id = $(this).data("id");
            handlePreviewCertificate(id);
          }
        );
      } catch (error) {
        setError("Failed to initialize table: " + error.message);
      }

      return () => {
        if ($.fn.DataTable.isDataTable("#certificateTable")) {
          $("#certificateTable").DataTable().destroy();
        }
      };
    }
  }, [data, loading, generatingPdf, generatingCertificateId]);

  const handleDelete = async () => {
    try {
      const result = await certificateAPI.delete(selectedId);

      if (result.success) {
        await fetchCertificates();
        setShowModal(false);
        setError("");
      } else {
        setError(result.error || "Failed to delete certificate");
      }
    } catch (err) {
      setError("Network error occurred while deleting certificate");
      console.error("Delete certificate error:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };

const handleSave = async () => {
  if (
    !formData.full_name ||
    !formData.CPD_activity_title ||
    !formData.date_of_CPD_activity ||
    !formData.no_CPD_hours_points
  ) {
    setError("Please fill in all required fields");
    return;
  }

  try {
    let result;

    if (editMode && selectedId) {
      result = await certificateAPI.update(selectedId, formData);
    } else {
      result = await certificateAPI.create(formData);
    }

    if (result.success) {
      await fetchCertificates();
      setShowModal(false);
      setFormData({
        full_name: "",
        CPD_activity_title: "",
        CPD_activity_code: "", // Keep as empty string
        date_of_CPD_activity: "",
        no_CPD_hours_points: "",
        certificate_state: "Generate",
      });
      setError("");
    } else {
      setError(
        result.error ||
          `Failed to ${editMode ? "update" : "create"} certificate`
      );
    }
  } catch (err) {
    const errorMsg = `Network error occurred while ${
      editMode ? "updating" : "creating"
    } certificate`;
    setError(errorMsg);
    console.error("Save certificate error:", err);
  }
};
  const handleAddNew = () => {
    setSelectedId(null);
    setFormData({
      full_name: "",
      CPD_activity_title: "",
      CPD_activity_code: "",
      date_of_CPD_activity: "",
      no_CPD_hours_points: "",
      certificate_state: "Generate",
    });
    setEditMode(true);
    setShowModal(true);
    setError("");
  };

  if (loading) {
    return (
      <div
        className="px-3 w-100 d-flex justify-content-center align-items-center"
        style={{ height: "400px" }}
      >
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 w-100">
      {/* Hidden Certificate Renderer for PDF Generation */}
      {hiddenRenderer}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="py-3 fw-bold" style={{ color: "#7a70ba" }}>
          CPD Certificates
        </h4>
        <Button
          onClick={handleAddNew}
          style={{ backgroundColor: "#7a70ba", border: "none" }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Add New Certificate
        </Button>
      </div>

      {error && (
        <Alert variant="danger" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}

      <div className="table-responsive">
        <table
          id="certificateTable"
          className="display table table-striped custom-data-table "
          style={{ width: "100%" }}
        ></table>
      </div>

      {/* Certificate Preview Modal */}
      <CertificatePreviewModal
        show={showPreviewModal}
        onHide={() => setShowPreviewModal(false)}
        certificateData={previewCertificate}
        onGeneratePDF={handleGeneratePDF}
      />

      {/* Edit/Add/Delete Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editMode
              ? selectedId
                ? "Edit Certificate"
                : "Add New Certificate"
              : "Confirm Delete"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editMode ? (
            <Form>
              <Form.Group controlId="formFullName" className="mt-3">
                <Form.Label>Full Name </Form.Label>
                <Form.Control
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                />
              </Form.Group>
              <Form.Group controlId="formActivityTitle" className="mt-3">
                <Form.Label>CPD Activity Title </Form.Label>
                <Form.Control
                  type="text"
                  name="CPD_activity_title"
                  value={formData.CPD_activity_title}
                  onChange={handleChange}
                  required
                  placeholder="Enter CPD activity title"
                />
              </Form.Group>
           <Form.Group controlId="formActivityCode" className="mt-3">
  <Form.Label>CPD Activity Code (Optional)</Form.Label>
  <Form.Control
    type="text"
    name="CPD_activity_code"
    value={formData.CPD_activity_code}
    onChange={handleChange}
    placeholder="Enter CPD activity code (optional)"
  />
</Form.Group>
              <div className="row">
                <div className="col-md-6">
                  <Form.Group controlId="formActivityDate" className="mt-3">
                    <Form.Label>Activity Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="date_of_CPD_activity"
                      value={formData.date_of_CPD_activity}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="formCPDHours" className="mt-3">
                    <Form.Label>CPD Hours/Points </Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      name="no_CPD_hours_points"
                      value={formData.no_CPD_hours_points}
                      onChange={handleChange}
                      required
                      placeholder="Enter CPD hours/points"
                      min="0"
                    />
                  </Form.Group>
                </div>
              </div>
              <Form.Group controlId="formCertificateState" className="mt-3">
                <Form.Label>Certificate State</Form.Label>
                <Form.Select
                  name="certificate_state"
                  value={formData.certificate_state}
                  onChange={handleChange}
                >
                  <option value="Generate">Generate</option>
                  <option value="Generated">Generated</option>
                  <option value="Regenerate">Regenerate</option>
                </Form.Select>
              </Form.Group>
            </Form>
          ) : (
            <div className="text-center">
              <i
                className="bi bi-exclamation-triangle text-warning"
                style={{ fontSize: "3rem" }}
              ></i>
              <h5 className="mt-3">
                Are you sure you want to delete this certificate?
              </h5>
              <p className="text-muted">
                This action cannot be undone and will permanently remove the
                certificate data.
              </p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="d-flex justify-content-between">
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            {editMode ? "Cancel" : "No, Keep It"}
          </Button>
          {editMode ? (
         <Button
  onClick={handleSave}
  style={{ backgroundColor: "#7a70ba", border: "none" }}
  disabled={
    !formData.full_name ||
    !formData.CPD_activity_title ||
    !formData.date_of_CPD_activity ||
    !formData.no_CPD_hours_points
  }
>
  {selectedId ? "Update" : "Create"} Certificate
</Button>
          ) : (
            <Button variant="danger" onClick={handleDelete}>
              <i className="bi bi-trash me-2"></i>
              Yes, Delete
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CertificateList;
