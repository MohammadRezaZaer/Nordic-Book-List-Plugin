import { lazy, Suspense, useMemo, useState } from 'react';
import {
    MRT_EditActionButtons,
    MaterialReactTable,
    type MRT_ColumnDef,
    type MRT_TableOptions,
    useMaterialReactTable,
} from 'material-react-table';
import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
} from '@mui/material';
import {
    QueryClient,
    QueryClientProvider,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

// dev‐only, you can remove in prod
const ReactQueryDevtoolsProduction = lazy(() =>
    import('@tanstack/react-query-devtools/build/modern/production.js').then(
        (d) => ({ default: d.ReactQueryDevtools }),
    ),
);
// const BookListSettings={
//     restUrl:"http://localhost/mrzlab/wp-json/book-list/v1/books",
//     nonce:"5552b45618"}
const queryClient = new QueryClient();

// Book type
export type Book = {
    id: number;
    title: string;
    author: string;
    published_year: number;
};

const Example = () => {
    const [validationErrors, setValidationErrors] = useState<
        Record<string, string | undefined>
    >({});

    // Columns definition
    const columns = useMemo<MRT_ColumnDef<Book>[]>(
        () => [
            {
                accessorKey: 'id',
                header: 'ID',
                enableEditing: false,
                size: 60,
            },
            {
                accessorKey: 'title',
                header: 'Title',
                muiEditTextFieldProps: {
                    required: true,
                    error: !!validationErrors.title,
                    helperText: validationErrors.title,
                    onFocus: () =>
                        setValidationErrors((prev) => ({ ...prev, title: undefined })),
                },
            },
            {
                accessorKey: 'author',
                header: 'Author',
                muiEditTextFieldProps: {
                    required: true,
                    error: !!validationErrors.author,
                    helperText: validationErrors.author,
                    onFocus: () =>
                        setValidationErrors((prev) => ({ ...prev, author: undefined })),
                },
            },
            {
                accessorKey: 'published_year',
                header: 'Year',
                muiEditTextFieldProps: {
                    required: true,
                    type: 'number',
                    error: !!validationErrors.published_year,
                    helperText: validationErrors.published_year,
                    onFocus: () =>
                        setValidationErrors((prev) => ({
                            ...prev,
                            published_year: undefined,
                        })),
                },
            },
        ],
        [validationErrors],
    );

    // READ
    const {
        data: books = [],
        isLoading: isLoadingBooks,
        isError: isLoadingBooksError,
        isFetching: isFetchingBooks,
    } = useQuery<Book[]>({
        queryKey: ['books'],
        queryFn: async () => {
            const res = await fetch(BookListSettings.restUrl);
            if (!res.ok) throw new Error('Error fetching books');
            return res.json();
        },
        refetchOnWindowFocus: false,
    });

    // CREATE
    const queryClientCtx = useQueryClient();
    const { mutateAsync: addBook, isLoading: isAddingBook } = useMutation({
        mutationFn: async (newBook: Omit<Book, 'id'>) => {
            const res = await fetch(BookListSettings.restUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': BookListSettings.nonce,
                },
                body: JSON.stringify(newBook),
            });
            if (!res.ok) throw new Error('Error adding book');
            return res.json();
        },
        onSuccess: () => {
            queryClientCtx.invalidateQueries({ queryKey: ['books'] });
        },
    });

    // Validate form values
    const validateBook = (b: Partial<Book>) => {
        const errs: Record<string, string> = {};
        const now = new Date().getFullYear();

        // Title: required, 2–255 chars
        if (!b.title || !b.title.trim()) {
            errs.title = 'Title is required';
        } else if (b.title.trim().length < 2) {
            errs.title = 'Title must be at least 2 characters';
        } else if (b.title.trim().length > 255) {
            errs.title = 'Title cannot exceed 255 characters';
        }

        // Author: required, 2–255 chars
        if (!b.author || !b.author.trim()) {
            errs.author = 'Author is required';
        } else if (b.author.trim().length < 2) {
            errs.author = 'Author must be at least 2 characters';
        } else if (b.author.trim().length > 255) {
            errs.author = 'Author cannot exceed 255 characters';
        }

        // Year: required, integer, between 1450 and current year
        const yr = b.published_year;
        if (yr === undefined || yr === null || `${yr}`.trim() === '') {
            errs.published_year = 'Published year is required';
        } else if (yr < 1450 || yr > now) {
            errs.published_year = `Published year must be between 1450 and ${now}`;
        }

        return errs;
    };



    // Handle create
    const handleCreate: MRT_TableOptions<Book>['onCreatingRowSave'] = async ({
                                                                                 values,
                                                                                 table,
                                                                             }) => {
        const errs = validateBook(values);
        if (Object.keys(errs).length) {
            setValidationErrors(errs);
            return;
        }
        setValidationErrors({});
        await addBook({
            title: values.title!,
            author: values.author!,
            published_year: values.published_year!,
        });
        table.setCreatingRow(null);
    };

    // Material React Table instance
    const table = useMaterialReactTable({
        columns,
        data: books,
        createDisplayMode: 'modal',
        editingMode: 'modal',
        enableEditing: false,
        getRowId: (row) => row.id,
        state: {
            isLoading: isLoadingBooks,
            isSaving: isAddingBook,
            showAlertBanner: isLoadingBooksError,
            showProgressBars: isFetchingBooks,
        },
        muiToolbarAlertBannerProps: isLoadingBooksError
            ? { color: 'error', children: 'Error loading books' }
            : undefined,
        onCreatingRowCancel: () => setValidationErrors({}),
        onCreatingRowSave: handleCreate,
        renderCreateRowDialogContent: ({ table, row, internalEditComponents }) => (
            <>
                <DialogTitle>Add New Book</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {internalEditComponents}
                </DialogContent>
                <DialogActions>
                    <MRT_EditActionButtons table={table} row={row} />
                </DialogActions>
            </>
        ),
        renderTopToolbarCustomActions: ({ table }) => (
            <Button
                variant="contained"
                onClick={() => table.setCreatingRow(true)}
            >
                Add New Book
            </Button>
        ),
    });

    return <MaterialReactTable table={table} />;
};

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Example />
            <Suspense fallback={null}>
                <ReactQueryDevtoolsProduction />
            </Suspense>
        </QueryClientProvider>
    );
}