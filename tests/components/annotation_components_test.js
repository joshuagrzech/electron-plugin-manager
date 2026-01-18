const fs = require('fs');
const path = require('path');

const COMPONENTS_DIR = path.resolve(__dirname, '../../src/renderer/src/components');

function testAnnotationComponents() {
  console.log('TEST: Annotation Components Structure');

  try {
    const starRatingPath = path.join(COMPONENTS_DIR, 'StarRating.tsx');
    const noteEditorPath = path.join(COMPONENTS_DIR, 'NoteEditor.tsx');
    const favoriteTogglePath = path.join(COMPONENTS_DIR, 'FavoriteToggle.tsx');

    // 1. StarRating
    if (!fs.existsSync(starRatingPath)) throw new Error('StarRating.tsx not found');
    const starContent = fs.readFileSync(starRatingPath, 'utf8');
    if (!starContent.includes('rating: number')) throw new Error('StarRating missing rating prop');
    if (!starContent.includes('onChange: (rating: number) => void')) throw new Error('StarRating missing onChange prop');

    // 2. NoteEditor
    if (!fs.existsSync(noteEditorPath)) throw new Error('NoteEditor.tsx not found');
    const noteContent = fs.readFileSync(noteEditorPath, 'utf8');
    if (!noteContent.includes('value: string')) throw new Error('NoteEditor missing value prop');
    if (!noteContent.includes('onChange: (value: string) => void')) throw new Error('NoteEditor missing onChange prop');
    if (!noteContent.includes('textarea')) throw new Error('NoteEditor must contain textarea');

    // 3. FavoriteToggle
    if (!fs.existsSync(favoriteTogglePath)) throw new Error('FavoriteToggle.tsx not found');
    const favContent = fs.readFileSync(favoriteTogglePath, 'utf8');
    if (!favContent.includes('isFavorite: boolean')) throw new Error('FavoriteToggle missing isFavorite prop');
    if (!favContent.includes('onToggle: () => void')) throw new Error('FavoriteToggle missing onToggle prop');

    console.log('PASS: Annotation components structure requirements met.');
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testAnnotationComponents();
