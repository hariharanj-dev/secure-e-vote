import React, { useState, useEffect } from 'react';
import API, { setAuthToken } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function Login({ setToken }) {
    const [voterId, setVoterId] = useState('');
    const [pin, setPin] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const savedVoterId = localStorage.getItem('voter_id');
        if (savedVoterId) setVoterId(savedVoterId);
    }, []);

    const submit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await API.post('/auth/login', { voterId, pin });
            const token = res.data.token;
            setAuthToken(token);
            if (setToken) setToken(token);
            localStorage.setItem('auth_token', token);
            localStorage.setItem('voter_info', JSON.stringify(res.data.voter));
            localStorage.setItem('voter_id', voterId);

            // Redirect directly to CastVote page
            navigate('/cast');
        } catch (err) {
            alert(err.response?.data?.error || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="card max-w-md mx-auto mt-20 p-8 shadow-lg rounded-xl border-t-4 border-cyan-600 bg-white">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Voter Login</h2>
            <form onSubmit={submit} className="space-y-4">
                <input
                    value={voterId}
                    onChange={e => setVoterId(e.target.value)}
                    placeholder="Voter ID"
                    className="w-full p-3 border rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    required
                />
                <input
                    type="password"
                    value={pin}
                    onChange={e => setPin(e.target.value)}
                    placeholder="PIN"
                    className="w-full p-3 border rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    required
                />
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-cyan-600 text-white py-3 rounded-lg font-bold hover:bg-cyan-700 transition duration-200 disabled:opacity-60"
                >
                    {isLoading ? 'Logging in...' : 'Login'}
                </button>
            </form>
        </div>
    );
}
