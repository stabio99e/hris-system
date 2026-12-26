import React from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
    BlockQuote,
    Bold,
    ClassicEditor,
    Essentials,
    Heading,
    Indent,
    Italic,
    Link as CkLink,
    List,
    Paragraph,
    Table,
    TableToolbar,
    Underline,
    Undo,
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

export default function RichTextEditor({ value = '', onChange, placeholder = '' }) {
    return (
        <div className="border border-slate-300 rounded-xl overflow-hidden bg-white">
            <CKEditor
                editor={ClassicEditor}
                data={value || ''}
                config={{
                    licenseKey: 'GPL',
                    placeholder,
                    plugins: [
                        Essentials,
                        Paragraph,
                        Heading,
                        Bold,
                        Italic,
                        Underline,
                        CkLink,
                        List,
                        BlockQuote,
                        Indent,
                        Table,
                        TableToolbar,
                        Undo,
                    ],
                    toolbar: [
                        'undo', 'redo', '|',
                        'heading', '|',
                        'bold', 'italic', 'underline', '|',
                        'link', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', '|',
                        'outdent', 'indent',
                    ],
                }}
                onChange={(_, editor) => {
                    onChange?.(editor.getData());
                }}
            />
        </div>
    );
}
