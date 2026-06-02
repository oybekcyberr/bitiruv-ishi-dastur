const TestModel = require('../models/test.model');
const UserModel = require('../models/user.model');
const ResultModel = require('../models/result.model');
const AssignmentModel = require('../models/assignment.model');
const AssignmentSubmissionModel = require('../models/assignmentSubmission.model');
const BaseController = require('./BaseController');
const testController = require('./test.controller');
const assignmentController = require('./assignment.controller');

// Dedicated controller for the "Umumiy tahlil" (Analysis) report page.
// Kept separate from the dashboard/home stats endpoints so the report page
// has its own API and can evolve independently of the home page.
class AnalysisController extends BaseController {
    getOverview = async (req, res, next) => {
        const currentUser = req.currentUser;
        const role = currentUser?.role;

        const userCount = await UserModel.count();
        const studentCount = await UserModel.count({ where: { role: 'Student' } });
        const teacherCount = await UserModel.count({ where: { role: 'Teacher' } });

        const testWhere = {};
        if (role === 'Teacher') {
            testWhere.teacherId = currentUser.id;
        }

        const tests = await TestModel.findAll({
            where: testWhere,
            order: [['createdAt', 'DESC']],
            include: [{ model: UserModel, as: 'teacher', attributes: ['firstname', 'lastname'] }]
        });

        const visibleTests = role === 'Student'
            ? tests.filter(test => testController.canStudentAccessTest(currentUser, test))
            : tests;

        const testIds = visibleTests.map(test => test.id);
        const testCount = visibleTests.length;

        const resultsWhere = {};
        if (role === 'Student') {
            resultsWhere.studentId = currentUser.id;
        } else if (testIds.length) {
            resultsWhere.testId = testIds;
        } else {
            resultsWhere.testId = null;
        }

        const results = await ResultModel.findAll({ where: resultsWhere });

        const resultCount = results.length;
        const averageScore = resultCount
            ? Math.round(results.reduce((sum, result) => sum + Number(result.percentage || 0), 0) / resultCount)
            : 0;

        let pendingTaskCount = 0;
        let completedTaskCount = 0;

        if (role === 'Student') {
            const solvedTestIds = new Set(results.map(result => result.testId));
            completedTaskCount = solvedTestIds.size;
            pendingTaskCount = visibleTests.filter(test => !solvedTestIds.has(test.id)).length;
        } else {
            completedTaskCount = resultCount;
            pendingTaskCount = visibleTests.filter(test => !test.deadline || new Date(test.deadline) >= new Date()).length;
        }

        const recentTests = visibleTests.slice(0, 5);

        const assignmentWhere = {};
        if (role === 'Teacher') {
            assignmentWhere.teacherId = currentUser.id;
        }

        const assignments = await AssignmentModel.findAll({
            where: assignmentWhere,
            order: [['createdAt', 'DESC']],
            include: [{ model: UserModel, as: 'teacher', attributes: ['firstname', 'lastname'] }]
        });

        const visibleAssignments = role === 'Student'
            ? assignments.filter(assignment => assignmentController.canStudentAccessAssignment(currentUser, assignment))
            : assignments;

        const submissionsWhere = {};
        if (role === 'Student') {
            submissionsWhere.studentId = currentUser.id;
        } else if (visibleAssignments.length) {
            submissionsWhere.assignmentId = visibleAssignments.map(item => item.id);
        } else {
            submissionsWhere.assignmentId = null;
        }

        const submissions = await AssignmentSubmissionModel.findAll({ where: submissionsWhere });

        // The report page must always reflect live data. Disable caching so a
        // second visit never receives a stale / empty response from the browser
        // HTTP cache or the PWA service worker.
        res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');

        res.send({
            testCount,
            userCount,
            studentCount,
            teacherCount,
            resultCount,
            averageScore,
            pendingTaskCount,
            completedTaskCount,
            recentTests,
            assignmentCount: visibleAssignments.length,
            submissionCount: submissions.length,
            recentAssignments: visibleAssignments.slice(0, 5)
        });
    };
}

module.exports = new AnalysisController();
