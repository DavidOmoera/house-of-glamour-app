# Admin Setup: Fixing Server Permission Errors

If you are seeing errors like "Could not refresh access token" or "Permission Denied" in your Admin Dashboard, it means your server environment is missing a critical permission in Google Cloud.

This is not a code bug, but a configuration step that must be completed manually.

**The Goal:** Grant the `Cloud Datastore User` role to the App Hosting service account.

---

### Step-by-Step Guide

1.  **Navigate to the IAM Page in Google Cloud**
    *   Open this direct link: [https://console.cloud.google.com/iam-admin/iam](https://console.cloud.google.com/iam-admin/iam)
    *   Ensure your project (`studio-231421685-eeae7`) is selected at the top.

2.  **Find the Correct Service Account**
    *   On the right side of the page, find and **check the box** that says **"Include Google-provided role grants"**. This is a critical step that reveals hidden accounts.
    *   In the "Filter" box, paste the following service account email address **exactly**:
        ```
        service-353502129899@gcp-sa-apphosting.iam.gserviceaccount.com
        ```
    *   You should now see exactly one row in the table for the **"Firebase App Hosting Service Agent"**.

3.  **Edit the Permissions**
    *   At the end of that single row, click the **pencil icon (✏️)** to edit the principal.
    *   A panel will slide out from the right, titled "Edit access".

4.  **Add the Required Role**
    *   In the "Edit access" panel, click the **"+ ADD ANOTHER ROLE"** button.
    *   A "Select a role" search box will appear. In that box, type:
        ```
        Cloud Datastore User
        ```
    *   Select the **`Cloud Datastore User`** role from the list that appears.

5.  **Save**
    *   Click the **"SAVE"** button at the bottom of the panel.

---

After completing these steps, the permission error will be resolved. Wait about 30 seconds, then refresh your Admin Dashboard and try creating a product again. It should now work successfully.
