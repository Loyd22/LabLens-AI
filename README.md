# Blood Chemistry Analyzer

An AI-powered blood chemistry report analysis application that provides comprehensive health interpretations with personalized lifestyle recommendations.

## Features

### 🔬 Blood Chemistry Analysis
- **Document Upload & AI Vision**: Upload images (JPG, PNG, GIF, BMP, TIFF) of blood chemistry reports
- **AI-Powered Extraction**: Automatic extraction of test results using vision-enabled large language models
- **Comprehensive Biomarker Tracking**: Support for lipid panels, liver function, kidney function, complete blood count, and metabolic panels
- **Reference Range Validation**: Automatic status determination (Normal, High, Low, Critical)
- **Trend Analysis**: Historical comparison with percentage changes and trend indicators

### 📊 Historical Tracking & Comparison
- **Time-based Analysis**: Compare current results with previous tests
- **Visual Trend Charts**: Interactive charts showing biomarker progression over time
- **Percentage Change Tracking**: Clear indicators of improvements or deteriorations
- **Date-stamped Progression**: Track health metrics across multiple test dates

### 🤖 AI-Powered Analysis
- **Personalized Recommendations**: AI-generated lifestyle advice based on specific test results
- **Risk Pattern Recognition**: Analysis of biomarker combinations and health patterns
- **Action Plan Generation**: Structured recommendations categorized by difficulty:
  - ✅ **Easy Changes**: Simple daily habits with immediate impact
  - ⚡ **Moderate Changes**: Lifestyle modifications requiring dedication
  - 🔥 **Hard Changes**: Significant transformations with substantial benefits

### 📱 Modern User Interface
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Interactive Dashboard**: Clean, intuitive interface for report management
- **Detailed Report Views**: Comprehensive analysis with visual indicators
- **Real-time Status Updates**: Live feedback on biomarker status and trends

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **AI Analysis**: OpenAI GPT-4
- **Document Processing**: Sharp (image optimization), OpenAI vision models
- **File Upload**: Multer for file handling
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- OpenAI API key

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
```bash
cp env.example .env
```
Edit `.env` with your database URL and OpenAI API key:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/blood_chemistry_db"
DIRECT_URL="postgresql://username:password@localhost:5432/blood_chemistry_db"
OPENAI_API_KEY="your_openai_api_key_here"
```

3. **Set up the database**:
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with sample data (optional)
npm run db:seed
```

4. **Start the development server**:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Usage

### Adding a Blood Report

#### Option 1: Upload Document (Recommended)
1. Navigate to the main dashboard
2. Click on "Upload" mode (default)
3. Upload an image (JPG, PNG, GIF, BMP, TIFF) of your blood chemistry report
4. Click "Analyze Document" - the AI will automatically extract test results
5. View the generated report and AI analysis

#### Option 2: Manual Input
1. Navigate to the main dashboard
2. Click on "Manual" mode
3. Fill in the report details (date, patient name, lab name)
4. Add biomarkers with their values, units, and reference ranges
5. Categorize biomarkers (e.g., "Lipid Panel", "Liver Function")
6. Submit the report

### AI Analysis
1. Click "Analyze" on any report
2. The AI will generate comprehensive analysis including:
   - Biomarker interpretation
   - Historical trend analysis
   - Personalized lifestyle recommendations
   - Risk assessment and health insights

### Viewing Detailed Reports
1. Click "View" on any report to see detailed analysis
2. View biomarker cards with visual status indicators
3. See historical trend charts for biomarkers with multiple data points
4. Read AI-generated analysis and recommendations

## Sample Data

The application includes sample data with realistic blood chemistry values across multiple test categories. Run `npm run db:seed` to populate your database with example reports showing trend analysis.

## API Endpoints

- `GET /api/reports` - Fetch all blood reports
- `POST /api/reports` - Create a new blood report (manual input)
- `GET /api/reports/[id]` - Get a specific report
- `DELETE /api/reports/[id]` - Delete a report
- `POST /api/analyze` - Generate AI analysis for a report
- `POST /api/upload` - Upload image files
- `POST /api/process-document` - Prepare uploaded images for AI analysis
- `POST /api/analyze-document` - Analyze uploaded document and create report

## Database Schema

The application uses Prisma with PostgreSQL to store:
- **BloodReport**: Report metadata and AI analysis
- **Biomarker**: Individual test results with status and trend data
- **Enums**: Status (NORMAL, HIGH, LOW, CRITICAL_HIGH, CRITICAL_LOW) and Trend (IMPROVING, DECLINING, STABLE)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Disclaimer

⚠️ **Medical Disclaimer**: This application is for informational purposes only and does not provide medical advice, diagnosis, or treatment. Always consult with qualified healthcare professionals for medical decisions.
