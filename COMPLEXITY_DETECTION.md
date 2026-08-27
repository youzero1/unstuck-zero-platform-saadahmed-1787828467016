# SUMMON Auto-Detection System

## Overview
SUMMON now automatically detects when users are requesting complex applications and switches to React + Vite multi-file mode without requiring manual framework selection.

## How It Works

### Detection Triggers
The system analyzes user prompts for complexity indicators:

**High Complexity (3 points each):**
- Social platforms, marketplaces, e-commerce
- Dashboards, admin panels, management systems
- User authentication, accounts, login systems
- Database integration, CRUD operations
- Real-time features, notifications, messaging
- Booking systems, scheduling applications

**Medium Complexity (2 points each):**
- Platforms, portals, workspaces
- User profiles, multiple pages, navigation
- Forms, search functionality, API integration
- Payment systems, analytics, reporting

**Complex Business Domains (2 points each):**
- Grocery, food delivery, fitness, health
- Finance, banking, travel, education
- Real estate, job boards, social networks

**Stay HTML (negative points):**
- Games, canvas projects, arcade-style apps
- Landing pages, portfolios, simple sites
- Coming soon pages, brochures

### Framework Selection Logic
- **Score ≥ 4**: Auto-switch to React + Vite
- **Score < 4**: Stay with single HTML file
- **Games detected**: Always stay HTML (React adds unnecessary complexity)

### Implementation Layers

1. **Backend Detection** (`complexityDetector.ts`):
   - Comprehensive keyword analysis
   - Pattern matching for common requests
   - Business domain recognition
   - Confidence scoring (0-100%)

2. **Frontend Hints** (`useAIBuilder.ts`):
   - Quick client-side detection for UI feedback
   - Shows toast notifications when switching modes
   - Provides immediate visual response

3. **Builder Integration** (`Builder.tsx`):
   - Automatically sets framework before generation
   - Updates project settings in database
   - Shows file tree for multi-file projects

## User Experience

### Before (Manual)
1. User: "Build a social platform for recipes"
2. SUMMON: *builds single HTML file*
3. User: "This looks amateur, can you make it a React project?"
4. SUMMON: *rebuilds as React project*

### After (Automatic)
1. User: "Build a social platform for recipes"
2. SUMMON: *detects complexity, switches to React*
3. SUMMON: "Complex app detected! Switching to React + Vite 🚀"
4. SUMMON: *builds professional multi-file project*

## Test Results

The detection system correctly identifies:
- ✅ Grocery Magic → React (complex social platform)
- ✅ Dashboard apps → React (management interfaces)
- ✅ E-commerce → React (user accounts + payments)
- ✅ Flappy Bird → HTML (games stay simple)
- ✅ Landing pages → HTML (static sites)
- ✅ Portfolio sites → HTML (simple showcases)

## Configuration

### Confidence Thresholds
- **95%**: Very high confidence (6+ trigger points)
- **80%**: Good confidence (4-5 points)
- **60%**: Moderate confidence (2-3 points)
- **40%**: Low confidence (1 point)
- **20%**: Very low confidence (0 points)

### Customization
The system can be fine-tuned by:
- Adjusting keyword weights in `complexityDetector.ts`
- Adding new business domain triggers
- Modifying the scoring threshold (currently 4)
- Adding pattern-based detection rules

## Benefits

1. **Better First Impressions**: Complex apps look professional from the start
2. **Reduced Iterations**: No need to rebuild in different frameworks
3. **Intelligent Defaults**: System matches user expectations automatically  
4. **Competitive Parity**: Matches Lovable/v0's intelligent project detection
5. **User Education**: Helps users understand when to use different architectures

## Future Enhancements

- **ML-based Detection**: Train on successful project patterns
- **User Preferences**: Remember user's preferred complexity settings
- **Project Templates**: Suggest specific templates based on detected domain
- **Progressive Enhancement**: Start simple, offer complexity upgrades during build