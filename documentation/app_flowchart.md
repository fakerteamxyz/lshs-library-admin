flowchart TD
    A[Root page] --> B[Sign-in page]
    A --> C[Sign-up page]
    B --> D{Submit credentials}
    C --> D
    D --> E[Call API auth route]
    E --> F{Auth valid}
    F --> G[Dashboard page]
    F --> B
    G --> H[Fetch dashboard data]