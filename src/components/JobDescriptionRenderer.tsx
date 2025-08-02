import React from 'react';
// import DOMPurify from 'isomorphic-dompurify';

interface JobDescriptionRendererProps {
  htmlContent: string;
}

const JobDescriptionRenderer: React.FC<JobDescriptionRendererProps> = ({ htmlContent }) => {
  // Sanitize HTML to prevent XSS attacks while allowing safe HTML elements
  // const sanitizedHTML = DOMPurify.sanitize(htmlContent, {
  //   ALLOWED_TAGS: [
  //     'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'span', 'div',
  //     'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  //     'ul', 'ol', 'li',
  //     'a', 'img',
  //     'blockquote', 'pre', 'code',
  //     'table', 'thead', 'tbody', 'tr', 'th', 'td',
  //     'hr'
  //   ],
  //   ALLOWED_ATTR: [
  //     'href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'id'
  //   ]
  // });

  return (
    <div 
      className="job-description prose prose-lg prose-gray max-w-none
        prose-headings:text-gray-900 prose-headings:font-bold prose-headings:mb-4
        prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
        prose-ul:list-disc prose-ul:list-inside prose-ul:space-y-2 prose-ul:mb-6
        prose-ol:list-decimal prose-ol:list-inside prose-ol:space-y-2 prose-ol:mb-6
        prose-li:text-gray-700 prose-li:leading-relaxed
        prose-strong:text-gray-900 prose-strong:font-semibold
        prose-em:italic
        prose-a:text-blue-600 prose-a:hover:text-blue-800 prose-a:underline
        prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-6 
        prose-blockquote:py-4 prose-blockquote:bg-blue-50 prose-blockquote:rounded-r-lg
        prose-code:bg-gray-100 prose-code:text-gray-800 prose-code:px-2 prose-code:py-1 
        prose-code:rounded prose-code:text-sm prose-code:font-mono
        prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:p-4 prose-pre:rounded-lg 
        prose-pre:overflow-x-auto prose-pre:mb-6
        prose-table:border-collapse prose-table:w-full prose-table:mb-6
        prose-th:border prose-th:border-gray-300 prose-th:bg-gray-50 prose-th:p-3 prose-th:text-left
        prose-td:border prose-td:border-gray-300 prose-td:p-3
        prose-hr:border-gray-200 prose-hr:my-8"
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
};

export default JobDescriptionRenderer;
