import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

type Book = { id: number; title: string; author: string; published_year: number };
type FormData = { title: string; author: string; published_year: number };
const BookListSettings={
    restUrl:"http://localhost/mrzlab/wp-json/book-list/v1/books",
    nonce:"5552b45618"}
const App: React.FC = () => {
    const [books, setBooks] = useState<Book[]>([]);
    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
        defaultValues: { title: '', author: '', published_year: new Date().getFullYear() }
    });

    const fetchBooks = async () => {
        const res = await fetch(BookListSettings.restUrl);
        const data: Book[] = await res.json();
        setBooks(data);
    };

    useEffect(() => { fetchBooks(); }, []);

    const onSubmit = async (data: FormData) => {
        const res = await fetch(BookListSettings.restUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-WP-Nonce': BookListSettings.nonce
            },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            reset();
            fetchBooks();
        } else {
            console.error('Failed to add book');
        }
    };

    return (
        <div className="max-w-xl mx-auto p-4 space-y-6">
            <h2 className="text-2xl font-bold">Book List</h2>

            <ul className="space-y-2">
                {books.map(b => (
                    <li key={b.id} className="border p-2 rounded">
                        <strong>{b.title}</strong> by {b.author} ({b.published_year})
                    </li>
                ))}
            </ul>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block">Title</label>
                    <input {...register('title', { required: true })} className="w-full border p-1" />
                    {errors.title && <span className="text-red-500">Required</span>}
                </div>
                <div>
                    <label className="block">Author</label>
                    <input {...register('author', { required: true })} className="w-full border p-1" />
                    {errors.author && <span className="text-red-500">Required</span>}
                </div>
                <div>
                    <label className="block">Published Year</label>
                    <input type="number"
                           {...register('published_year', { required: true, min: 1 })}
                           className="w-full border p-1"
                    />
                    {errors.published_year && <span className="text-red-500">Invalid year</span>}
                </div>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                    Add Book
                </button>
            </form>
        </div>
    );
};

export default App;