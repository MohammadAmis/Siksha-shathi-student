
export const GeminiService = {
    async generateDiagnosticQuestions(topic: string, level: string = 'intermediate') {
        try {
            const response = await fetch('/api/diagnose', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ topic, level }),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch questions');
            }

            return await response.json();
        } catch (error) {
            console.error('Error generating diagnostic questions:', error);
            throw error;
        }
    },

    async generateLessonPlan(topic: string) {
        try {
            const response = await fetch('/api/generate-lesson', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ topic }),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch lesson plan');
            }

            return await response.json();
        } catch (error) {
            console.error('Error generating lesson plan:', error);
            throw error;
        }
    }
};
