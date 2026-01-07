# Workflow Builder

A modern, interactive workflow builder application that allows users to create, edit, and manage workflows using a drag-and-drop interface.

## 🚀 Features

- **Interactive Canvas**: Drag and drop nodes onto a canvas using React Flow
- **Node Types**: 
  - Input nodes (blue) with text input capabilities
  - Output nodes (green) that display received data
- **Real-time Data Flow**: Text flows from input nodes to connected output nodes
- **Node Management**: Click nodes to edit names, descriptions, and values
- **Workflow Validation**: Ensures workflows have proper structure and connections
- **Save/Load**: Persist workflows using a REST API backend
- **Responsive Design**: Clean, professional interface that works on different screen sizes

## 🛠 Tech Stack

### Frontend
- **React 19** with TypeScript
- **React Flow** for the interactive canvas
- **CSS3** for styling
- **UUID** for unique identifiers

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose ODM
- **Joi** for request validation
- **CORS** for cross-origin requests
- **Helmet** for security headers
- **Morgan** for logging

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- MongoDB Atlas account (or local MongoDB installation)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd workflow-builder
```

### 2. Install Dependencies

#### Frontend
```bash
cd frontend
npm install
```

#### Backend
```bash
cd backend
npm install
```

### 3. Environment Configuration

### Backend Environment
```bash
cd backend
cp .env.example .env
```

Update the `.env` file with your MongoDB connection string:
```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://workflow-builder:workflow-builder@cluster0.dfz4z.mongodb.net/workflow-builder?retryWrites=true&w=majority
API_VERSION=v1
```

**Note**: Replace the MongoDB URI with your own cluster details if using a different database.

#### Frontend Environment (Optional)
Create `frontend/.env` if you need to customize the API URL:
```env
REACT_APP_API_URL=http://localhost:3001/api
```

## 🏃‍♂️ Running the Application

### Development Mode

#### 1. Start the Backend Server
```bash
cd backend
npm run dev
```
The API will be available at `http://localhost:3001`

#### 2. Start the Frontend (in a new terminal)
```bash
cd frontend
npm start
```
The application will open at `http://localhost:3000`

### Production Mode

#### Backend
```bash
cd backend
npm run build
npm start
```

#### Frontend
```bash
cd frontend
npm run build
# Serve the build folder with your preferred static server
```

## 📖 Usage Guide

### Creating a Workflow

1. **Add Nodes**: Drag Input and Output nodes from the sidebar onto the canvas
2. **Connect Nodes**: Click and drag from an Input node's output port (right side) to an Output node's input port (left side)
3. **Configure Nodes**: Click on any node to open the settings panel and edit:
   - Node name (required)
   - Description (optional)
   - Default value (for Input nodes)
4. **Enter Data**: Type text into Input nodes to see it flow to connected Output nodes
5. **Save Workflow**: Click "Save Workflow" in the toolbar (requires valid workflow)

### Workflow Validation

The system validates workflows before saving:
- ✅ At least one Input node must exist
- ✅ At least one Output node must exist
- ✅ All nodes must be connected
- ✅ No circular connections allowed
- ✅ Only Input → Output connections permitted

### Loading Workflows

Click "Load Workflow" to open a list of all saved workflows. You can:
- **Load**: Restore a workflow to the canvas
- **Delete**: Permanently remove a workflow
- **View Details**: See node count, connections, and last updated time

## 🔌 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### Health Check
```http
GET /health
```
Returns server status and uptime.

#### Get All Workflows
```http
GET /workflows
```
Returns all saved workflows, sorted by most recent.

#### Create Workflow
```http
POST /workflows
Content-Type: application/json

{
  "name": "My Workflow",
  "description": "Optional description",
  "nodes": [...],
  "edges": [...]
}
```

#### Get Specific Workflow
```http
GET /workflows/:id
```

#### Update Workflow
```http
PUT /workflows/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "nodes": [...],
  "edges": [...]
}
```

#### Delete Workflow
```http
DELETE /workflows/:id
```

#### Get Workflow Statistics
```http
GET /workflows/stats
```
Returns statistics about all workflows including total count, average nodes per workflow, etc.

### Response Format
```json
{
  "success": true,
  "data": {...},
  "message": "Optional message"
}
```

Error responses:
```json
{
  "success": false,
  "error": "Error type",
  "message": "Error description",
  "details": [...]
}
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📁 Project Structure

```
workflow-builder/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── nodes/       # Custom node components
│   │   │   ├── Sidebar.tsx  # Node palette sidebar
│   │   │   ├── Toolbar.tsx  # Top toolbar
│   │   │   └── WorkflowCanvas.tsx # Main canvas component
│   │   ├── services/        # API service layer
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Utility functions
│   │   └── App.tsx          # Main app component
│   └── package.json
├── backend/                 # Express backend API
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # Data models
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   └── server.ts        # Main server file
│   └── package.json
└── README.md
```

## 🎯 Design Decisions

### Frontend Architecture
- **Component-based**: Modular React components for maintainability
- **Custom CSS**: Used regular CSS instead of Tailwind for better control and fewer dependencies
- **React Flow**: Chosen for its robust node-based interface capabilities
- **TypeScript**: Ensures type safety and better developer experience

### Backend Architecture
- **RESTful API**: Standard REST endpoints for predictable API behavior
- **In-memory Storage**: Simple Map-based storage for demo purposes (easily replaceable with database)
- **Validation Layer**: Joi schemas for request validation and business logic validation
- **Error Handling**: Centralized error handling with proper HTTP status codes

### Data Flow
- **Unidirectional**: Input → Output flow prevents complexity
- **Real-time Updates**: Immediate visual feedback when typing in Input nodes
- **Validation**: Client and server-side validation for data integrity

## 🔮 Future Improvements

### Immediate Enhancements
- **Database Integration**: Replace in-memory storage with PostgreSQL/MongoDB
- **Workflow List UI**: Better interface for browsing and selecting workflows
- **Node Deletion**: Add ability to delete individual nodes
- **Undo/Redo**: Implement command pattern for action history

### Advanced Features
- **Workflow Versioning**: Track changes and allow rollbacks
- **Workflow Templates**: Pre-built workflow templates
- **Export/Import**: JSON export/import functionality
- **Collaboration**: Multi-user editing capabilities
- **Advanced Node Types**: Transform, filter, and processing nodes
- **Workflow Execution**: Actually run workflows with real data processing

### Technical Improvements
- **Performance**: Virtualization for large workflows
- **Testing**: Comprehensive test coverage
- **Documentation**: API documentation with Swagger/OpenAPI
- **Deployment**: Docker containers and CI/CD pipeline
- **Monitoring**: Logging, metrics, and error tracking

## 🐛 Known Limitations

1. **Single Workflow Loading**: Currently loads only the most recent workflow
2. **No Node Deletion**: Nodes can only be cleared via "Clear Canvas"
3. **Basic Validation**: Limited to structural validation
4. **No Persistence**: Data is lost when backend restarts (in-memory storage)
5. **No Authentication**: No user management or access control

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Kill process on port 3000 or 3001
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

#### CORS Issues
Ensure the backend `.env` file has the correct `FRONTEND_URL` setting.

#### API Connection Failed
1. Verify backend is running on port 3001
2. Check frontend API URL configuration
3. Ensure no firewall blocking local connections

#### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

For additional help, please open an issue in the repository.