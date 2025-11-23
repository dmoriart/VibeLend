import { useState } from 'react';
import axios from 'axios';

export default function DocumentUpload({ onDataExtracted, documentType = 'id' }) {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult(null);
            setError(null);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type.startsWith('image/')) {
            setFile(droppedFile);
            setResult(null);
            setError(null);

            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(droppedFile);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const processDocument = async () => {
        if (!file) return;

        setIsProcessing(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const endpoint = documentType === 'id'
                ? 'http://localhost:8000/documents/process-id'
                : 'http://localhost:8000/documents/process-paystub';

            const response = await axios.post(endpoint, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setResult(response.data);

            // Call callback if extraction was successful
            if (response.data.success && onDataExtracted) {
                onDataExtracted(response.data);
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to process document');
        } finally {
            setIsProcessing(false);
        }
    };

    const getConfidenceColor = (confidence) => {
        if (confidence >= 80) return 'text-green-400';
        if (confidence >= 50) return 'text-yellow-400';
        return 'text-red-400';
    };

    const getConfidenceLabel = (confidence) => {
        if (confidence >= 80) return 'High';
        if (confidence >= 50) return 'Medium';
        return 'Low';
    };

    return (
        <div className="space-y-4">
            {/* Drop Zone */}
            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed border-white/30 rounded-lg p-8 text-center hover:border-purple-500/50 transition-colors cursor-pointer"
                onClick={() => document.getElementById('file-input').click()}
            >
                {preview ? (
                    <div className="space-y-4">
                        <img
                            src={preview}
                            alt="Preview"
                            className="max-h-48 mx-auto rounded-lg border border-white/20"
                        />
                        <p className="text-white/70 text-sm">{file.name}</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <svg className="w-12 h-12 mx-auto text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <div>
                            <p className="text-white font-medium">Click to upload or drag and drop</p>
                            <p className="text-white/60 text-sm mt-1">
                                {documentType === 'id' ? 'Driver\'s License or ID' : 'Paystub or Income Statement'}
                            </p>
                            <p className="text-white/40 text-xs mt-1">PNG, JPG up to 10MB</p>
                        </div>
                    </div>
                )}
                <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
            </div>

            {/* Process Button */}
            {file && !result && (
                <button
                    onClick={processDocument}
                    disabled={isProcessing}
                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                >
                    {isProcessing ? (
                        <>
                            <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
                            Processing with OCR...
                        </>
                    ) : (
                        <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Extract {documentType === 'id' ? 'Name' : 'Income'}
                        </>
                    )}
                </button>
            )}

            {/* Error Display */}
            {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">
                    <div className="flex items-start gap-2">
                        <svg className="w-5 h-5 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <p className="font-semibold">Error</p>
                            <p className="text-sm">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Results Display */}
            {result && (
                <div className={`p-4 rounded-lg border ${result.success
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-yellow-500/10 border-yellow-500/30'
                    }`}>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-white">Extraction Results</h3>
                            <div className="flex items-center gap-2">
                                <span className="text-white/60 text-sm">Confidence:</span>
                                <span className={`font-bold ${getConfidenceColor(result.confidence)}`}>
                                    {result.confidence.toFixed(0)}% ({getConfidenceLabel(result.confidence)})
                                </span>
                            </div>
                        </div>

                        {result.success ? (
                            <div className="space-y-2">
                                {result.name && (
                                    <div className="bg-white/5 rounded p-3">
                                        <p className="text-white/60 text-sm">Extracted Name:</p>
                                        <p className="text-white font-medium text-lg">{result.name}</p>
                                    </div>
                                )}
                                {result.income && (
                                    <div className="bg-white/5 rounded p-3">
                                        <p className="text-white/60 text-sm">Extracted Annual Income:</p>
                                        <p className="text-white font-medium text-lg">
                                            ${result.income.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                )}
                                <p className="text-white/70 text-sm">{result.message}</p>

                                {result.confidence < 80 && (
                                    <div className="mt-3 p-2 bg-yellow-500/20 border border-yellow-500/30 rounded text-yellow-400 text-xs">
                                        ⚠️ Confidence is below 80%. Please verify the extracted data.
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <p className="text-white/70">{result.message}</p>
                                {result.raw_text && (
                                    <details className="mt-3">
                                        <summary className="text-white/60 text-sm cursor-pointer hover:text-white/80">
                                            View raw OCR text
                                        </summary>
                                        <pre className="mt-2 p-3 bg-white/5 rounded text-xs text-white/70 overflow-auto max-h-40">
                                            {result.raw_text}
                                        </pre>
                                    </details>
                                )}
                            </div>
                        )}

                        {result.success && (
                            <button
                                onClick={() => {
                                    setFile(null);
                                    setPreview(null);
                                    setResult(null);
                                }}
                                className="w-full mt-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-all"
                            >
                                Upload Another Document
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
