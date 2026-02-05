/**
 * Alert Details Controller
 * Handles the logic for the specific Alert Details page.
 */
app.controller('AlertDetailsController', ['$scope', '$timeout', 'MockBackendService', function ($scope, $timeout, MockBackendService) {
    // State
    $scope.alert = null;
    $scope.timeline = [];
    $scope.loadingAction = false;

    // --- Init ---
    $scope.init = function (alertData) {
        $scope.alert = alertData;

        // Generate Mock Timeline if not present
        if (!$scope.timeline || $scope.timeline.length === 0) {
            $scope.generateMockTimeline();
        }
    };

    // Listen for broadcast from MainController
    $scope.$on('ALERT_DATA_UPDATED', function (evt, alert) {
        console.log("Alert Details Controller received data:", alert);
        $scope.init(alert);
    });

    $scope.goBack = function () {
        $scope.$parent.activePage = 'alerts';
    };

    // --- Actions ---
    $scope.acknowledge = function () {
        if (!$scope.alert) return;
        $scope.loadingAction = true;

        MockBackendService.acknowledgeAlert($scope.alert.id).then(function () {
            $scope.alert.status = 'Read';
            $scope.addToTimeline('User acknowledged the alert', 'Just now');
            $scope.loadingAction = false;
        });
    };

    $scope.resolve = function () {
        if (!$scope.alert) return;
        $scope.loadingAction = true;

        MockBackendService.resolveAlert($scope.alert.id).then(function () {
            $scope.alert.status = 'Resolved';
            $scope.addToTimeline('User resolved the alert', 'Just now');
            $scope.loadingAction = false;
        });
    };
    $scope.viewCamera = function () {
        if (!$scope.alert) return;
        // Mock Navigation to Camera / Multiview
        console.log("Navigating to camera view for:", $scope.alert.cameraName);
        alert("Navigating to full view of " + ($scope.alert.cameraName || "Camera"));
    };

    $scope.deleteAlert = function () {
        if (!$scope.alert) return;
        if (!confirm("Are you sure you want to delete this alert?")) return;

        $scope.loadingAction = true;
        MockBackendService.deleteAlert($scope.alert.id).then(function () {
            $scope.loadingAction = false;
            $scope.goBack();
            // Emit event to refresh active alerts list if needed, or rely on parent controller refetch
            $scope.$emit('ALERT_DELETED', $scope.alert.id);
        });
    };

    // --- Helpers ---
    $scope.generateMockTimeline = function () {
        var t = new Date($scope.alert.timestamp);
        $scope.timeline = [
            { text: 'Alert triggered by System', time: t.toLocaleTimeString() }
        ];

        // Add some random fake history if old
        if ($scope.alert.status === 'Read') {
            $scope.timeline.push({ text: 'User viewed alert details', time: '2 mins later' });
        }
        if ($scope.alert.status === 'Resolved') {
            $scope.timeline.push({ text: 'User acknowledged alert', time: '5 mins later' });
            $scope.timeline.push({ text: 'User marked as resolved', time: '10 mins later' });
        }
    };

    $scope.addToTimeline = function (text, time) {
        $scope.timeline.unshift({ text: text, time: time });
    };

    $scope.getSeverityClass = function (severity) {
        if (!severity) return '';
        return 'severity-' + severity.toLowerCase();
    };
}]);
