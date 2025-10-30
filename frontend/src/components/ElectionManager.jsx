import React, { useState, useEffect } from 'react';
import API, { setAdminSecret } from '../api/client';

const CandidateFormRow = ({ candidate, index, updateCandidate, removeCandidate }) => (
    <div className="flex gap-3 items-center mb-2 p-3 border border-teal-300 rounded-lg bg-white shadow-md transition hover:bg-teal-50">
        <span className="font-bold text-teal-800 w-6 flex-shrink-0">{index + 1}.</span>
        <input 
            placeholder="Candidate Name" 
            value={candidate.name} 
            onChange={e => updateCandidate(index, 'name', e.target.value)} 
            className="flex-1 p-2 border border-gray-300 rounded text-sm focus:border-teal-500 focus:ring-teal-500" 
        />
        <input 
            placeholder="Party Name" 
            value={candidate.party} 
            onChange={e => updateCandidate(index, 'party', e.target.value)} 
            className="flex-1 p-2 border border-gray-300 rounded text-sm focus:border-teal-500 focus:ring-teal-500" 
        />
        <input 
            placeholder="Motto/Slogan (Optional)" 
            value={candidate.motto} 
            onChange={e => updateCandidate(index, 'motto', e.target.value)} 
            className="flex-1 p-2 border border-gray-300 rounded text-sm focus:border-teal-500 focus:ring-teal-500" 
        />
        <button onClick={() => removeCandidate(index)} className="text-red-600 hover:text-red-800 transition duration-150 p-2 text-sm font-semibold">
            Remove
        </button>
    </div>
);

export default function ElectionManager({ adminPass }) {
    const [electionName, setElectionName] = useState('General Election');
    const [candidates, setCandidates] = useState([]);
    const [currentElection, setCurrentElection] = useState(null);

    const fetchCurrentElection = async () => {
        if (!adminPass) return; 
        setAdminSecret(adminPass); 
        try {
            const res = await API.get('/admin/election');
            if (res.data.election) {
                setCurrentElection(res.data.election);
                setElectionName(res.data.election.electionName);
                setCandidates(res.data.election.candidates.map(c => ({ name: c.name, party: c.party, motto: c.motto })));
            } else {
                setCurrentElection(null);
                setCandidates([{ name: '', party: '', motto: '' }]);
            }
        } catch (err) {
            console.error('Failed to fetch election info:', err);
        }
    };
    
    useEffect(() => {
        if (adminPass) {
            fetchCurrentElection();
        }
    }, [adminPass]);


    const addCandidate = () => {
        setCandidates([...candidates, { name: '', party: '', motto: '' }]);
    };

    const removeCandidate = (indexToRemove) => {
        setCandidates(candidates.filter((_, index) => index !== indexToRemove));
    };

    const updateCandidate = (index, field, value) => {
        const newCandidates = [...candidates];
        newCandidates[index][field] = value;
        setCandidates(newCandidates);
    };

    const saveElection = async () => {
        if (!adminPass) return alert('Please enter and load the Admin Secret first.');
        if (!electionName.trim()) return alert('Please enter an election name.');
        const validCandidates = candidates.filter(c => c.name.trim() && c.party.trim());
        if (validCandidates.length < 1) return alert('Please add at least one candidate with a name and party.');

        setAdminSecret(adminPass); 
        try {
            await API.post('/admin/election', { electionName, candidates: validCandidates });
            alert('Election configuration saved successfully! This is now the active election.');
            fetchCurrentElection();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to save election. Check console for details.');
        }
    };

    return (
        <div className="mt-8 p-8 rounded-2xl bg-teal-50 border-4 border-teal-500 shadow-2xl">
            <h3 className="text-3xl font-extrabold mb-5 text-teal-800 border-b-4 border-teal-300 pb-3">🗳️ Admin: Election Configuration</h3>
            
            {currentElection && (
                <div className="mb-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-base text-gray-700 rounded-lg">
                    <p><strong>Currently Active Election:</strong> <span className="font-extrabold text-red-600">{currentElection.electionName}</span></p>
                    <p className="mt-1">Warning: Saving a new configuration will immediately replace the current live election.</p>
                </div>
            )}

            <label className="block text-gray-700 font-bold mb-2 mt-4 text-lg">Election Title:</label>
            <input 
                placeholder="e.g., General Election 2025" 
                value={electionName} 
                onChange={e => setElectionName(e.target.value)} 
                required 
                className="w-full p-3 border-2 border-gray-400 rounded-lg mb-6 font-semibold text-xl focus:border-teal-600 focus:ring-teal-600" 
            />

            <h4 className="font-extrabold text-teal-700 mb-3 text-xl border-b pb-1">Candidates List</h4>
            <div className="max-h-96 overflow-y-auto pr-2">
                {candidates.map((c, index) => (
                    <CandidateFormRow 
                        key={index} 
                        candidate={c} 
                        index={index} 
                        updateCandidate={updateCandidate} 
                        removeCandidate={removeCandidate} 
                    />
                ))}
            </div>

            <div className="flex justify-between items-center mt-6 pt-5 border-t-2 border-teal-200">
                <button 
                    onClick={addCandidate} 
                    className="bg-teal-600 text-white px-5 py-2 rounded-lg hover:bg-teal-700 transition font-bold shadow-md"
                >
                    + Add New Candidate
                </button>
                <button 
                    onClick={saveElection} 
                    className="bg-red-700 text-white px-6 py-3 rounded-lg hover:bg-red-800 transition duration-200 font-extrabold shadow-xl text-lg"
                >
                    SET NEW ELECTION LIVE
                </button>
            </div>
        </div>
    );
}