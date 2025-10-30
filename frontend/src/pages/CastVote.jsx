import React, { useEffect, useState } from 'react';
import API, { setAuthToken } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';

export default function CastVote() {
    const [candidates, setCandidates] = useState([]);
    const [selected, setSelected] = useState(localStorage.getItem('pre_vote_candidate_selected') || localStorage.getItem('pre_vote_candidate') || null);
    const [voter, setVoter] = useState(JSON.parse(localStorage.getItem('voter_info') || 'null'));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Set auth token from localStorage
        const token = localStorage.getItem('auth_token');
        if (token) setAuthToken(token);

        let mounted = true;
        API.get('/vote/candidates')
            .then(r => { if (mounted) setCandidates(r.data.candidates || []) })
            .catch(err => {
                console.error(err);
                alert('Failed to load candidates. Please login again.');
                navigate('/login');
            });
        return () => { mounted = false; };
    }, [navigate]);

    async function submit() {
        if (!selected) return alert('No candidate selected');
        setIsSubmitting(true);
        try {
            const candidateId = String(selected);
            const res = await API.post('/vote/cast', { candidateId });
            const { transactionId, voteTime } = res.data || { transactionId: Date.now(), voteTime: new Date().toISOString() };

            // --- Generate professional receipt PDF ---
            const doc = new jsPDF();
            const margin = 20;
            let y = 20; // Starting Y position

            // 1. Header
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(20);
            doc.text('Official E-Voting Receipt', margin, y);
            y += 10;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text('This document confirms the successful submission of a secure, digital vote.', margin, y);
            y += 10;
            doc.line(margin, y, 190, y); // Horizontal line separator
            y += 10;

            // 2. Transaction Details
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text('Transaction Details', margin, y);
            y += 7;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.text(`Transaction ID:`, margin, y);
            doc.text(`${transactionId}`, 60, y);
            y += 7;
            doc.text(`Vote Submission Time:`, margin, y);
            doc.text(`${new Date(voteTime).toLocaleString()}`, 60, y);
            y += 10;
            doc.line(margin, y, 190, y);
            y += 10;

            // 3. Voter Information
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text('Voter Identification', margin, y);
            y += 7;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            
            // Safe access to voter properties
            const voterId = voter?.voterId || 'N/A';
            const firstName = voter?.firstName || 'N/A';
            const lastName = voter?.lastName || 'N/A';
            const email = voter?.email || 'N/A';
            const district = voter?.district || 'N/A';

            doc.text(`Voter ID:`, margin, y);
            doc.text(`${voterId}`, 60, y);
            y += 7;
            doc.text(`Voter Name:`, margin, y);
            doc.text(`${firstName} ${lastName}`, 60, y);
            y += 7;
            doc.text(`Email Address:`, margin, y);
            doc.text(`${email}`, 60, y);
            y += 7;
            doc.text(`Voting District:`, margin, y);
            doc.text(`${district}`, 60, y);
            y += 10;
            doc.line(margin, y, 190, y);
            y += 10;

            // 4. Candidate Voted For
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text('Voted Candidate', margin, y);
            y += 7;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            const selectedCandidate = candidates.find(c => String(c.id) === candidateId);
            const candidateName = selectedCandidate?.name || candidateId;
            const candidateParty = selectedCandidate?.party || 'N/A';
            const candidateMotto = selectedCandidate?.motto || 'N/A';
            
            doc.text(`Candidate Name:`, margin, y);
            doc.text(`${candidateName}`, 60, y);
            y += 7;
            doc.text(`Political Party:`, margin, y);
            doc.text(`${candidateParty}`, 60, y);
            y += 7;
            
            doc.setFontSize(10);
            doc.text(`Motto:`, margin, y);
            // Use doc.splitTextToSize for long motto
            const mottoLines = doc.splitTextToSize(`"${candidateMotto}"`, 120);
            doc.text(mottoLines, 60, y);
            y += (mottoLines.length * 5) + 5; // Adjust Y based on line count
            doc.line(margin, y, 190, y);
            y += 10;

            // 5. Declaration Paragraph
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text('Official Declaration', margin, y);
            y += 7;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            const declarationText = `I, ${firstName} ${lastName} (Voter ID: ${voterId}), hereby declare that I have voluntarily cast my vote for ${candidateName} of the ${candidateParty} on ${new Date(voteTime).toLocaleDateString()} at ${new Date(voteTime).toLocaleTimeString()}. This electronic receipt serves as the sole proof of my transaction and submission to the secure e-voting system, recorded under Transaction ID: ${transactionId}. I understand that this vote is final and irreversible.`;
            
            // Split declaration into lines for professional wrapping
            const declarationLines = doc.splitTextToSize(declarationText, 170); // Max width of 170
            doc.text(declarationLines, margin, y, { align: "justify" });
            y += (declarationLines.length * 5) + 15;
            
            // Footer
            doc.setFontSize(8);
            doc.text("NOTE: This is a digital receipt and may be subject to verification by election authorities.", margin, y);


            doc.save(`vote_receipt_${transactionId}.pdf`);
            // --- End of PDF Generation ---

            alert('Vote cast successfully! Receipt downloaded.');
            localStorage.removeItem('pre_vote_candidate');
            localStorage.removeItem('pre_vote_candidate_selected');
            navigate('/prepoll');
        } catch (err) {
            console.error('Vote submit error', err);
            alert(err.response?.data?.error || 'Vote failed. Please login again.');

            // Handle invalid token
            if (err.response?.status === 401 || (err.response?.data?.error && String(err.response.data.error).toLowerCase().includes('token'))) {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('voter_info');
                try { setAuthToken(null); } catch (e) { }
                navigate('/login');
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    // Existing return statement for the React component's UI
    return (
        <div className="card bg-white p-8 rounded-xl shadow-xl border-t-4 border-cyan-600 max-w-4xl mx-auto mt-10">
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Final Vote Confirmation</h2>
            <p className="mb-6 text-lg">
                Selected candidate: <strong className="text-cyan-600">{candidates.find(c => String(c.id) === String(selected))?.name || 'None'}</strong>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidates.map(c => (
                    <div
                        key={c.id}
                        onClick={() => setSelected(String(c.id))}
                        className={`p-4 rounded-lg border-2 transition duration-200 transform hover:scale-[1.01] hover:shadow-md cursor-pointer 
                            ${String(selected) === String(c.id) ? 'border-cyan-600 bg-cyan-50 shadow-lg' : 'border-gray-200 bg-white hover:border-gray-300'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div className="font-semibold text-gray-800">{c.name}</div>
                            <div className="text-sm font-medium text-cyan-600 bg-cyan-100 p-1 px-2 rounded-full">{c.party}</div>
                        </div>
                        <div className="text-sm italic text-gray-600 mt-2">{c.motto}</div>
                    </div>
                ))}
            </div>
            <div className="mt-8 flex justify-end">
                <button
                    onClick={submit}
                    disabled={isSubmitting}
                    className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold shadow-lg hover:bg-green-700 transition duration-200 disabled:opacity-60"
                >
                    {isSubmitting ? 'Submitting...' : 'Confirm & Cast Vote'}
                </button>
            </div>
        </div>
    );
}