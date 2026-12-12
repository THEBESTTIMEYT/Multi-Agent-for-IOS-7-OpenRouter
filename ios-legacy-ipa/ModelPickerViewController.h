#import <UIKit/UIKit.h>

@protocol ModelPickerDelegate <NSObject>
- (void)modelPickerDidSelectModelId:(NSString *)modelId modelName:(NSString *)modelName;
@end

@interface ModelPickerViewController : UITableViewController
@property (nonatomic, weak) id<ModelPickerDelegate> delegate;
@property (nonatomic, copy) NSString *selectedModelId;
@property (nonatomic, copy) NSString *apiBaseURL;
@property (nonatomic, copy) NSString *apiKey;
@end
