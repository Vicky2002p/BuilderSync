import { useState, useRef } from "react";
import { uploadFile } from "../../utils/api";
import toast from "react-hot-toast";

const FloorDetailsModal = ({ floor, onClose, onUpdate }) => {
  const [layoutUrl, setLayoutUrl] = useState(floor.layoutUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [changesToBeMade, setChangesToBeMade] = useState("");
  const fileInputRef = useRef(null);

  // Handle file upload or replacement
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Only PNG, JPEG, JPG, or PDF files are allowed.");
      return;
    }

    setIsUploading(true);
    try {
      const filePath = `floor-plans/${floor.id}/${Date.now()}.${file.name
        .split(".")
        .pop()}`;
      const newUrl = await uploadFile(
        "floor-plans",
        file,
        filePath,
        allowedTypes
      );
      setLayoutUrl(newUrl);
      onUpdate({ ...floor, layoutUrl: newUrl }); // Update parent state
      toast.success(
        layoutUrl ? "Floor plan replaced!" : "Floor plan uploaded!"
      );
    } catch (err) {
      console.error("File upload error:", err);
      toast.error("Failed to upload file: " + err.message);
    } finally {
      setIsUploading(false);
      fileInputRef.current.value = ""; // Reset input
    }
  };

  // Placeholder: Save changes to be made (requires Supabase update)
  const handleSaveChanges = () => {
    if (changesToBeMade.trim()) {
      // TODO: Call API to update floor's change_history or a separate changes_to_be_made field
      onUpdate({
        ...floor,
        changeHistory: [...floor.changeHistory, changesToBeMade],
      });
      setChangesToBeMade("");
      toast.success("Changes saved!");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-builderSync-card rounded-xl border border-builderSync-border p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-builderSync-text">
            {floor.name} Details
          </h2>
          <button
            onClick={onClose}
            className="text-builderSync-text hover:text-builderSync-accent"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 2D Floor Plan Display */}
        <div className="mb-6">
          <p className="text-sm text-builderSync-accent mb-2">2D Floor Plan</p>
          {layoutUrl ? (
            <div className="bg-[#f5f5f5] p-4 rounded-md shadow-inner">
              {layoutUrl.endsWith(".pdf") ? (
                <iframe
                  src={layoutUrl}
                  title={`${floor.name} floor plan`}
                  className="w-full h-64 rounded-md"
                  style={{ border: "none" }}
                />
              ) : (
                <img
                  src={layoutUrl}
                  alt={`${floor.name} floor plan`}
                  className="w-full h-auto max-h-64 object-contain rounded-md"
                />
              )}
            </div>
          ) : (
            <p className="text-builderSync-accent italic">
              No floor plan uploaded yet.
            </p>
          )}
          <div className="mt-4">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/png,image/jpeg,image/jpg,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
              id={`file-upload-${floor.id}`}
            />
            <button
              onClick={() => fileInputRef.current.click()}
              className="bg-builderSync-accent text-[#121212] px-4 py-2 rounded-md font-semibold hover:bg-builderSync-hover disabled:opacity-50"
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2 inline"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Uploading...
                </>
              ) : layoutUrl ? (
                "Replace Floor Plan"
              ) : (
                "Upload Floor Plan"
              )}
            </button>
          </div>
        </div>

        {/* Floor Details */}
        <div className="space-y-4">
          <div>
            <p className="text-sm text-builderSync-accent">Status</p>
            <p>
              {floor.status === "under_construction"
                ? "Under Construction"
                : "Completed"}
            </p>
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Contractor</p>
            <p>{floor.contractor || "Not assigned"}</p>
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Completion Date</p>
            <p>{floor.completionDate || "Not set"}</p>
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Change History</p>
            {floor.changeHistory.length > 0 ? (
              <ul className="list-disc pl-5 max-h-40 overflow-y-auto">
                {floor.changeHistory.map((change, index) => (
                  <li key={index} className="text-builderSync-text">
                    {change}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="italic">No changes recorded.</p>
            )}
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">
              Changes to Be Made
            </p>
            <textarea
              value={changesToBeMade}
              onChange={(e) => setChangesToBeMade(e.target.value)}
              className="w-full p-2 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent"
              placeholder="Enter changes to be made..."
              rows={4}
            />
            <button
              onClick={handleSaveChanges}
              className="mt-2 bg-builderSync-accent text-[#121212] px-4 py-2 rounded-md font-semibold hover:bg-builderSync-hover"
              disabled={!changesToBeMade.trim()}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FloorDetailsModal;
