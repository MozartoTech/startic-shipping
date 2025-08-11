<?php
// send_quote.php - Enhanced PHP script with debugging and multiple email methods

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Set content type for JSON response
header('Content-Type: application/json');

// Allow CORS if needed
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Function to sanitize input data
function sanitize_input($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data);
    return $data;
}

// Function to validate email
function validate_email($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

// Function to log debug information
function debug_log($message) {
    $log_file = 'logs/debug.log';
    if (!file_exists('logs')) {
        mkdir('logs', 0755, true);
    }
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($log_file, "[$timestamp] $message\n", FILE_APPEND | LOCK_EX);
}

// Check if form was submitted via POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    debug_log("Form submission received");
    
    // Initialize response array
    $response = array();
    
    // Get and sanitize form data
    $name = isset($_POST['name']) ? sanitize_input($_POST['name']) : '';
    $email = isset($_POST['email']) ? sanitize_input($_POST['email']) : '';
    $service = isset($_POST['service']) ? sanitize_input($_POST['service']) : '';
    $phone = isset($_POST['phone']) ? sanitize_input($_POST['phone']) : '';
    $message = isset($_POST['message']) ? sanitize_input($_POST['message']) : '';
    
    debug_log("Form data - Name: $name, Email: $email, Service: $service");
    
    // Validation
    $errors = array();
    
    if (empty($name)) {
        $errors[] = "Name is required.";
    }
    
    if (empty($email)) {
        $errors[] = "Email is required.";
    } elseif (!validate_email($email)) {
        $errors[] = "Invalid email format.";
    }
    
    if (empty($service)) {
        $errors[] = "Product category is required.";
    }
    
    if (empty($message)) {
        $errors[] = "Message is required.";
    }
    
    // If there are validation errors
    if (!empty($errors)) {
        debug_log("Validation errors: " . implode(", ", $errors));
        $response['success'] = false;
        $response['message'] = "Please fix the following errors: " . implode(", ", $errors);
        echo json_encode($response);
        exit;
    }
    
    // ====================
    // EMAIL CONFIGURATION
    // ====================
    
    // IMPORTANT: Change this to your actual email address
    $admin_email = "mozartostudio.com"; // ⚠️ UPDATE THIS!
    
    // Alternative: Use a Gmail or other email service for testing
    // $admin_email = "yourgmail@gmail.com";
    
    debug_log("Admin email set to: $admin_email");
    
    // Email subject
    $email_subject = "New Shipping Quote Request - SwiftShip Express";
    
    // Create simple text email first (more reliable than HTML)
    $email_body = "NEW SHIPPING QUOTE REQUEST\n";
    $email_body .= "========================\n\n";
    $email_body .= "Customer Information:\n";
    $email_body .= "Name: " . $name . "\n";
    $email_body .= "Email: " . $email . "\n";
    $email_body .= "Phone: " . ($phone ? $phone : "Not provided") . "\n";
    $email_body .= "Product Category: " . ucfirst($service) . "\n\n";
    $email_body .= "Message:\n" . $message . "\n\n";
    $email_body .= "Submission Details:\n";
    $email_body .= "Date: " . date('Y-m-d H:i:s') . "\n";
    $email_body .= "IP Address: " . $_SERVER['REMOTE_ADDR'] . "\n";
    
    // Simple headers for better compatibility
    $headers = "From: noreply@" . $_SERVER['HTTP_HOST'] . "\r\n";
    $headers .= "Reply-To: " . $email . "\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
    
    debug_log("Attempting to send email to: $admin_email");
    debug_log("Email subject: $email_subject");
    debug_log("Headers: $headers");
    
    // Method 1: Try standard PHP mail() function
    $mail_sent = false;
    
    if (function_exists('mail')) {
        debug_log("Using PHP mail() function");
        $mail_sent = mail($admin_email, $email_subject, $email_body, $headers);
        debug_log("Mail function result: " . ($mail_sent ? "SUCCESS" : "FAILED"));
        
        if (!$mail_sent) {
            $last_error = error_get_last();
            debug_log("Last PHP error: " . print_r($last_error, true));
        }
    } else {
        debug_log("PHP mail() function not available");
    }
    
    // Method 2: Alternative - Save to file if email fails
    if (!$mail_sent) {
        debug_log("Email failed, saving to file instead");
        
        $file_content = "=== NEW QUOTE REQUEST ===\n";
        $file_content .= "Timestamp: " . date('Y-m-d H:i:s') . "\n";
        $file_content .= "Name: " . $name . "\n";
        $file_content .= "Email: " . $email . "\n";
        $file_content .= "Phone: " . ($phone ? $phone : "Not provided") . "\n";
        $file_content .= "Service: " . ucfirst($service) . "\n";
        $file_content .= "Message: " . $message . "\n";
        $file_content .= "IP: " . $_SERVER['REMOTE_ADDR'] . "\n";
        $file_content .= "========================\n\n";
        
        $quotes_file = 'logs/quote_requests.txt';
        if (!file_exists('logs')) {
            mkdir('logs', 0755, true);
        }
        
        $file_saved = file_put_contents($quotes_file, $file_content, FILE_APPEND | LOCK_EX);
        debug_log("File save result: " . ($file_saved ? "SUCCESS" : "FAILED"));
        
        if ($file_saved) {
            $response['success'] = true;
            $response['message'] = "Thank you! Your quote request has been received and saved. We'll contact you within 24 hours. (Note: Email system is being configured)";
            debug_log("Response sent - file save success");
        } else {
            $response['success'] = false;
            $response['message'] = "Sorry, there was an error processing your request. Please try again later or contact us directly.";
            debug_log("Response sent - file save failed");
        }
    } else {
        // Email was sent successfully
        debug_log("Email sent successfully");
        
        // Send confirmation email to customer (optional)
        $customer_subject = "Quote Request Received - SwiftShip Express";
        $customer_body = "Dear " . $name . ",\n\n";
        $customer_body .= "Thank you for your quote request! We have received your inquiry for " . ucfirst($service) . " shipping services.\n\n";
        $customer_body .= "Our team will review your requirements and get back to you within 24 hours with a detailed quote.\n\n";
        $customer_body .= "If you have any urgent questions, please contact us at:\n";
        $customer_body .= "Email: support@swiftshipexpress.com\n";
        $customer_body .= "Phone: +1 (555) SWIFT-SHIP\n\n";
        $customer_body .= "Thank you for choosing SwiftShip Express!\n\n";
        $customer_body .= "Best regards,\n";
        $customer_body .= "The SwiftShip Express Team";
        
        $customer_headers = "From: noreply@" . $_SERVER['HTTP_HOST'] . "\r\n";
        $customer_headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
        
        // Try to send customer confirmation
        $customer_mail_sent = mail($email, $customer_subject, $customer_body, $customer_headers);
        debug_log("Customer confirmation email result: " . ($customer_mail_sent ? "SUCCESS" : "FAILED"));
        
        $response['success'] = true;
        $response['message'] = "Thank you! Your quote request has been submitted successfully. We'll get back to you within 24 hours.";
    }
    
} else {
    // Not a POST request
    debug_log("Invalid request method: " . $_SERVER["REQUEST_METHOD"]);
    $response['success'] = false;
    $response['message'] = "Invalid request method.";
}

// Send JSON response
echo json_encode($response);

// Log the final response
debug_log("Final response: " . json_encode($response));

?>