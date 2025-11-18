import { useState, useEffect } from 'react';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    orderBy,
    query,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../utils/firebase';

export const usePosts = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch all posts
    const fetchPosts = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);

            const postsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            }));

            setPosts(postsData);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching posts:', err);
        } finally {
            setLoading(false);
        }
    };

    // Create post
    const createPost = async (postData) => {
        try {
            const docRef = await addDoc(collection(db, 'posts'), {
                ...postData,
                upvotes: 0,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            await fetchPosts(); // Refresh
            return docRef.id;
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    // Update post
    const updatePost = async (id, updates) => {
        try {
            const postRef = doc(db, 'posts', id);
            await updateDoc(postRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });
            await fetchPosts();
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    // Delete post
    const deletePost = async (id) => {
        try {
            await deleteDoc(doc(db, 'posts', id));
            await fetchPosts();
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    // Upvote post
    const upvotePost = async (id, currentUpvotes) => {
        try {
            const postRef = doc(db, 'posts', id);
            await updateDoc(postRef, {
                upvotes: currentUpvotes + 1
            });
            await fetchPosts();
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    return {
        posts,
        loading,
        error,
        createPost,
        updatePost,
        deletePost,
        upvotePost,
        refetch: fetchPosts
    };
};