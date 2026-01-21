"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import "../ion.css";

type StoredFile = {
  name: string;
  path: string;
  created_at: string;
  isDeleted: boolean;
  isStarred: boolean;
};

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [recycleBin, setRecycleBin] = useState<StoredFile[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<StoredFile | null>(null);

  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState("drive");
  const [starred, setStarred] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [sharingFile, setSharingFile] = useState<StoredFile | null>(null);
  const [shareEmail, setShareEmail] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");

  //GRANT FUNCTIONING
  const handleGrantEmail = (file: StoredFile | null) => {
    if (!file || !shareEmail) {
      alert("Please enter a target agent email.");
      return;
    }

    // Get the public URL for the file
    const { data } = supabase.storage.from("files").getPublicUrl(file.path);
    const fileLink = data.publicUrl;

    const subject = encodeURIComponent(
      `ION CLOUD: Clearance Granted for ${file.name}`,
    );
    const body = encodeURIComponent(
      `Protocol initialized.\n\nYou have been granted access to the following asset: ${file.name}\n\nAccess Link: ${fileLink}\n\nRegards,\nIon Cloud Sync Protocol`,
    );

    // This opens the user's default mail app (Outlook, Gmail, Apple Mail)
    window.location.href = `mailto:${shareEmail}?subject=${subject}&body=${body}`;
  };

  // ✅ FETCH FILES
  const fetchFiles = async () => {
    const { data: metadata, error } = await supabase
      .from("file metadata")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !metadata) return;

    // Convert metadata to StoredFile[]
    const mapped: StoredFile[] = metadata.map((m) => ({
      name: m.path.split("-").slice(1).join("-"),
      path: m.path,
      created_at: m.created_at!,
      isDeleted: m.isDeleted,
      isStarred: m.isStarred,
    }));

    // Set React states
    setFiles(mapped.filter((f) => !f.isDeleted));
    setRecycleBin(mapped.filter((f) => f.isDeleted));
    setStarred(mapped.filter((f) => f.isStarred).map((f) => f.name));
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // ✅ UPLOAD
  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const file = new FormData(e.currentTarget).get("file") as File | null;
    if (!file) return;

    const path = `${Date.now()}-${file.name}`;
    await supabase.storage.from("files").upload(path, file);

    await supabase.from("file metadata").insert({
      path,
      isDeleted: false,
      isStarred: false,
    });

    formRef.current?.reset();
    fetchFiles();
  };

  // ✅ DOWNLOAD
  const handleDownload = (path: string) => {
    const { data } = supabase.storage.from("files").getPublicUrl(path);
    window.open(data.publicUrl, "_blank");
  };

  // Soft delete → move to recycle
  const handleDelete = async (file: StoredFile) => {
    await supabase
      .from("file metadata")
      .update({ isDeleted: true })
      .eq("path", file.path);
    setFiles((prev) => prev.filter((f) => f.path !== file.path));
    setRecycleBin((prev) => [...prev, file]);
    setStarred((prev) => prev.filter((s) => s !== file.name));
  };

  // Undo
  const handleUndo = async (file: StoredFile) => {
    await supabase
      .from("file metadata")
      .update({ isDeleted: false })
      .eq("path", file.path);

    setRecycleBin((prev) => prev.filter((f) => f.path !== file.path));
    setFiles((prev) => [...prev, file]);
  };

  // Star/Unstar
  const toggleStar = async (file: StoredFile) => {
    const isCurrentlyStarred = starred.includes(file.name);
    await supabase
      .from("file metadata")
      .update({ isStarred: !isCurrentlyStarred })
      .eq("path", file.path);

    setStarred((prev) =>
      isCurrentlyStarred
        ? prev.filter((f) => f !== file.name)
        : [...prev, file.name],
    );
  };

  // ✅ PERMANENT DELETE
  const handlePermanentDelete = async () => {
    if (!confirmDelete) return;

    console.log("Deleting path:", confirmDelete.path);
    const { error: storageError } = await supabase.storage
      .from("files")
      .remove([confirmDelete.path]);

    if (storageError) {
      alert("Failed to permanently delete from storage");
      return;
    }

    // Remove metadata
    await supabase
      .from("file metadata")
      .delete()
      .eq("path", confirmDelete.path);

    setRecycleBin((prev) => prev.filter((f) => f.path !== confirmDelete.path));
    setConfirmDelete(null);
    fetchFiles();
  };

  // ✅ SHARE FUNCTION (Placeholder)
  const handleShare = (file: StoredFile) => {
    setSharingFile(file);
    setGeneratedLink(""); // Reset for new file
  };

  const handleEnableLink = (file: StoredFile) => {
    const { data } = supabase.storage.from("files").getPublicUrl(file.path);
    setGeneratedLink(data.publicUrl);
  };

  const copyToClipboard = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      alert("Protocol Link Copied!");
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">I</div>
          <div className="brand-text">
            <span className="brand-ion">ION</span>
            <span className="brand-cloud">CLOUD</span>
            <p className="brand-sub">SYNC PROTOCOL</p>
          </div>
        </div>

        <div className="nav">
          {[
            ["drive", "⬛", "IonDrive"],
            ["activity", "📄", "Activity"],
            ["priority", "★", "Priority"],
            ["recycle", "🗑", "Recycle"],
          ].map(([key, icon, label]) => (
            <div
              key={key}
              className={`nav-item ${activeTab === key ? "active" : ""}`}
              onClick={() => setActiveTab(key)}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <div className="main">
        {/* 🔝 TOP BAR */}
        <div className="topbar">
          {/* Search */}
          <div className="search-bar">
            <svg className="search-icon" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search across Ion Cloud..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Grid/List Toggle + Upload */}
          <div className="topbar-actions">
            <div className="view-toggle">
              <button
                className={`icon-btn ${view === "grid" ? "active" : ""}`}
                onClick={() => setView("grid")}
              >
                ⬜
              </button>
              <button
                className={`icon-btn ${view === "list" ? "active" : ""}`}
                onClick={() => setView("list")}
              >
                ☰
              </button>
            </div>

            <form ref={formRef} onSubmit={handleUpload}>
              <input
                type="file"
                name="file"
                id="fileInput"
                hidden
                onChange={() => formRef.current?.requestSubmit()}
              />
              <label htmlFor="fileInput" className="upload-btn">
                + Upload
              </label>
            </form>
          </div>
        </div>

        {/* FILES */}
        {activeTab !== "recycle" && (
          <div className={`files ${view}`}>
            {files
              .filter((file) => {
                const matchesSearch = file.name
                  .toLowerCase()
                  .includes(searchQuery.toLowerCase());

                const matchesTab =
                  activeTab === "priority" ? starred.includes(file.name) : true;

                return matchesSearch && matchesTab;
              })
              .map((file) => (
                <div key={file.path} className="folder-card">
                  <div className="folder-header">
                    <div className="folder-icon">📁</div>
                    <span
                      className={`star ${
                        starred.includes(file.name) ? "active" : ""
                      }`}
                      onClick={() => toggleStar(file)}
                    >
                      ★
                    </span>
                  </div>

                  <p className="folder-name">{file.name}</p>
                  <span className="folder-type">FILE</span>

                  <div className="folder-actions">
                    <button onClick={() => handleDownload(file.path)}>
                      Download
                    </button>
                    <button onClick={() => handleShare(file)}>Share</button>
                    <button onClick={() => handleDelete(file)}>Delete</button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* RECYCLE BIN */}
        {activeTab === "recycle" && (
          <div className="files grid">
            {recycleBin.map((file) => (
              <div key={file.path} className="folder-card">
                <div className="folder-header">
                  <div className="folder-icon">🗑️</div>
                </div>

                <p className="folder-name">{file.name}</p>
                <span className="folder-type">TRASH</span>

                <div className="folder-actions">
                  <button
                    style={{
                      background: "white",
                      color: "black",
                      fontWeight: "700",
                      border: "2px solid #ff4da6",
                      padding: "8px 14px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      transition: "color 0.2s ease, transform 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#ff4da6";
                      e.currentTarget.style.transform = "scale(1.03)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "black";
                      e.currentTarget.style.transform = "scale(1)";
                    }}
                    onClick={() => setConfirmDelete(file)}
                  >
                    Delete Permanently
                  </button>

                  <button
                    style={{
                      background: "#f0f0f0",
                      color: "#333",
                      fontWeight: "600",
                      padding: "8px 14px",
                      borderRadius: "6px",
                      marginLeft: "10px",
                      cursor: "pointer",
                    }}
                    onClick={() => handleUndo(file)}
                  >
                    Undo
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CONFIRMATION MODAL */}
      {confirmDelete && (
        <div className="overlay">
          <div className="confirm-box">
            <p className="confirm-title">
              Are you sure you want to delete it permanently?
            </p>
            <p className="confirm-text">
              Deleting files from Trash leads to permanent removal of that file.
            </p>
            <div className="confirm-actions">
              <button className="btn-danger" onClick={handlePermanentDelete}>
                DELETE
              </button>
              <button
                className="btn-secondary"
                onClick={() => setConfirmDelete(null)}
              >
                NO
              </button>
            </div>
          </div>
        </div>
      )}
      {/* SHARE ASSETS MODAL */}
      {sharingFile && (
        <div className="overlay">
          <div className="share-card">
            <button className="close-x" onClick={() => setSharingFile(null)}>
              ✕
            </button>

            <h2 className="share-title">S H A R E A S S E T S</h2>

            <div className="share-section">
              <p className="section-label">CLEARANCE TARGETS</p>
              <div className="input-group">
                <input
                  type="email"
                  placeholder="Enter Agent Email..."
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  className="share-input"
                />

                {/* GRANT BUTTON HANDLING. */}
                <button
                  className="grant-btn"
                  onClick={() => handleGrantEmail(sharingFile)}
                >
                  GRANT
                </button>
              </div>
            </div>

            <div className="share-section">
              <div className="visibility-header">
                <div>
                  <p className="section-label">Network Visibility</p>
                  <p className="visibility-status">
                    <span className="dot"></span>
                    {generatedLink ? "SYNCHRONIZED ACCESS" : "PRIVATE INSTANCE"}
                  </p>
                </div>
                {generatedLink ? (
                  <button
                    className="revoke-btn"
                    onClick={() => setGeneratedLink("")}
                  >
                    REVOKE ACCESS
                  </button>
                ) : (
                  <button
                    className="enable-btn"
                    onClick={() => handleEnableLink(sharingFile)}
                  >
                    ENABLE LINK
                  </button>
                )}
              </div>
            </div>

            {generatedLink && (
              <div className="link-box">
                <input
                  readOnly
                  value={generatedLink}
                  className="link-display"
                />
                <button className="copy-btn" onClick={copyToClipboard}>
                  COPY
                </button>
              </div>
            )}

            <button className="commit-btn" onClick={() => setSharingFile(null)}>
              COMMIT ACCESS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
