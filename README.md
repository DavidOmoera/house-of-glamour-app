# House Of Glamour - A Firebase Studio Project

This is a Next.js starter project created in Firebase Studio. It's a fully functional e-commerce and portfolio application for a high-end fashion brand, complete with an admin dashboard and AI-powered features.

## Your Live Application

Your app is deployed and live. You can manage your deployment and set up a custom domain from your [Vercel Dashboard](https://vercel.com).

## Final Steps to Make Your Site Your Own

The code for your site is complete, but it's currently using placeholder data. The final steps involve you, the site owner, populating it with your real content.

### 1. Add Your Products

Your products are managed in your Firestore database. The easiest way to add them is using the built-in Admin Dashboard.

1.  Navigate to the `/admin` page on your live site.
2.  You will initially see "Access Denied". This is expected. You need to grant yourself admin privileges first (see next step).
3.  Once you have admin access, go to the "Products" tab in the dashboard.
4.  Click "Create Product" and fill in the details for each item you want to sell.

### 2. Grant Yourself Admin Access

To access the Admin Dashboard on your live site, you must manually add your user account to the `roles_admin` collection in Firestore.

1.  Go to the [Firebase Console](https://console.firebase.google.com) and select your project.
2.  Navigate to **Authentication -> Users** and find your own user account. Copy your **User UID**.
3.  Navigate to **Firestore Database**.
4.  If it doesn't exist, create a new collection named `roles_admin`.
5.  Inside `roles_admin`, click **"Add document"**.
6.  For the **Document ID**, paste your **User UID** that you copied earlier.
7.  Inside the document, add a single field:
    *   **Field name**: `isAdmin`
    *   **Type**: `boolean`
    *   **Value**: `true`
8.  Click **"Save"**.
9.  Now, when you go to the `/admin` page on your live site, you should have full access to the dashboard.

### 3. Troubleshooting Admin Errors

If you have granted yourself admin access but are still seeing **"Permission Denied"** or **"Could not refresh access token"** errors when trying to create/edit products or plans, it is due to a server permission issue.

**Please follow the step-by-step guide in `docs/ADMIN-SETUP.md` to resolve this.**

### 4. Update Product Images

The application uses a central file to manage product imagery.

1.  Upload your product photos to a hosting service. **Firebase Storage** is an excellent and free place to start. You can find it in your Firebase Console under **Storage**. Upload your images there and get the public URL for each one.
2.  Open the `src/lib/placeholder-images.json` file in your code editor.
3.  This file contains a list of all placeholder images. Find the entries corresponding to your products (e.g., `rtw-1`, `bespoke-1`, etc.) or add new ones.
4.  Update the `imageUrl` for each product with the public URL of your actual product photo. The `id` in this file must match the `images` array you set for the product in the Admin Dashboard.
5.  Commit and push this change to your GitHub repository. Vercel will automatically redeploy your site with the updated images.

### 5. Customize Site Content

Review all the pages and update the text (descriptions, "About Us" sections, contact details in the footer, etc.) to match your brand's voice and information.

---

Your site is now ready for you to take full ownership. Congratulations again on building and deploying a complete, professional web application
