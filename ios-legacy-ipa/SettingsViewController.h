#import <UIKit/UIKit.h>

@protocol SettingsViewControllerDelegate <NSObject>
- (void)settingsDidUpdate;
- (void)settingsDidRequestClearHistory;
@end

@interface SettingsViewController : UITableViewController
@property (nonatomic, weak) id<SettingsViewControllerDelegate> delegate;
@end
