// 'use strict';

// import Link from 'next/link';

// export default function SuccessPage() {
//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
//       <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
        
//         {/* Animated Checkmark Icon */}
//         <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-100 mb-6 animate-bounce">
//           <svg
//             className="h-12 w-12 text-green-600"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//             xmlns="http://www.w3.org/2000/svg"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="3"
//               d="M5 13l4 4L19 7"
//             ></path>
//           </svg>
//         </div>

//         {/* Heading */}
//         <h1 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
//           Payment Successful!
//         </h1>
        
//         {/* Description */}
//         <p className="text-gray-600 mb-8 leading-relaxed">
//           Thank you for choosing Flow CRM. Your subscription is now fully active, and your workspace has been configured.
//         </p>

//         {/* Action Button */}
//         <Link
//   href="/onboarding/complete-setup"
//   className="inline-flex w-full items-center justify-center px-6 py-3.5 border border-transparent text-base font-medium rounded-xl text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-200 transition-all duration-200 shadow-md shadow-green-100"
// >
//   Complete Setup
//   <svg 
//     className="w-5 h-5 ml-2 -mr-1" 
//     fill="currentColor" 
//     viewBox="0 0 20 20" 
//     xmlns="http://www.w3.org/2000/svg"
//   >
//     <path 
//       fillRule="evenodd" 
//       d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" 
//       clipRule="evenodd"
//     ></path>
//   </svg>
// </Link>

//         {/* Support Link */}
//         <div className="mt-6 text-sm text-gray-500">
//           Having trouble? <a href="mailto:support@flowcrm.com" className="text-green-600 hover:underline">Contact Support</a>
//         </div>

//       </div>
//     </div>
//   );
// }

'use client';

import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div className="text-center space-y-6">
      {/* Checkmark Icon */}
      <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-success-light">
        <svg
          className="h-10 w-10 text-success"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            d="M5 13l4 4L19 7"
          ></path>
        </svg>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-text tracking-tight">
          Payment successful
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed max-w-sm mx-auto">
          Thank you for choosing LeadFlow CRM. Your subscription is active and your workspace is ready to be finalized.
        </p>
      </div>

      <Link
        href="/onboarding/complete-setup"
        className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary-ring focus:ring-offset-2"
      >
        Complete Setup
        <svg
          className="w-4 h-4 ml-2"
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
            clipRule="evenodd"
          ></path>
        </svg>
      </Link>

      <p className="text-sm text-text-muted">
        Having trouble?{' '}
        <a href="mailto:support@flowcrm.com" className="text-primary hover:underline">
          Contact Support
        </a>
      </p>
    </div>
  );
}