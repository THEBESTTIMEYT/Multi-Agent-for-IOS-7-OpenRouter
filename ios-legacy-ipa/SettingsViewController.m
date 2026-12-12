#import "SettingsViewController.h"

NSString * const kPrefApiKey = @"or_api_key";
NSString * const kPrefBaseURL = @"or_base_url";
NSString * const kPrefSystemPrompt = @"or_system_prompt";
NSString * const kPrefBubbleTheme = @"or_bubble_theme";
NSString * const kPrefTemperature = @"or_temperature";

@interface SettingsViewController () <UITextFieldDelegate>
@property (nonatomic, strong) UITextField *apiKeyField;
@property (nonatomic, strong) UITextField *baseURLField;
@property (nonatomic, strong) UITextField *systemPromptField;
@property (nonatomic, strong) UISegmentedControl *bubbleSegment;
@property (nonatomic, strong) UISlider *tempSlider;
@property (nonatomic, strong) UILabel *tempValueLabel;
@end

@implementation SettingsViewController

- (instancetype)init {
    self = [super initWithStyle:UITableViewStyleGrouped];
    return self;
}

- (void)viewDidLoad {
    [super viewDidLoad];
    self.title = @"Settings";

    self.navigationItem.rightBarButtonItem = [[UIBarButtonItem alloc]
        initWithBarButtonSystemItem:UIBarButtonSystemItemDone
        target:self
        action:@selector(saveAndDismiss)];

    NSUserDefaults *ud = [NSUserDefaults standardUserDefaults];

    self.apiKeyField = [[UITextField alloc] initWithFrame:CGRectMake(0, 0, 220, 32)];
    self.apiKeyField.placeholder = @"sk-or-v1-...";
    self.apiKeyField.text = [ud stringForKey:kPrefApiKey] ?: @"";
    self.apiKeyField.secureTextEntry = YES;
    self.apiKeyField.autocorrectionType = UITextAutocorrectionTypeNo;
    self.apiKeyField.autocapitalizationType = UITextAutocapitalizationTypeNone;
    self.apiKeyField.clearButtonMode = UITextFieldViewModeWhileEditing;
    self.apiKeyField.textAlignment = NSTextAlignmentRight;
    self.apiKeyField.delegate = self;

    self.baseURLField = [[UITextField alloc] initWithFrame:CGRectMake(0, 0, 220, 32)];
    self.baseURLField.placeholder = @"https://openrouter.ai/api/v1";
    self.baseURLField.text = [ud stringForKey:kPrefBaseURL] ?: @"https://openrouter.ai/api/v1";
    self.baseURLField.autocorrectionType = UITextAutocorrectionTypeNo;
    self.baseURLField.autocapitalizationType = UITextAutocapitalizationTypeNone;
    self.baseURLField.keyboardType = UIKeyboardTypeURL;
    self.baseURLField.textAlignment = NSTextAlignmentRight;
    self.baseURLField.delegate = self;

    self.systemPromptField = [[UITextField alloc] initWithFrame:CGRectMake(0, 0, 220, 32)];
    self.systemPromptField.placeholder = @"Optional system instructions...";
    self.systemPromptField.text = [ud stringForKey:kPrefSystemPrompt] ?: @"";
    self.systemPromptField.clearButtonMode = UITextFieldViewModeWhileEditing;
    self.systemPromptField.textAlignment = NSTextAlignmentRight;
    self.systemPromptField.delegate = self;

    self.bubbleSegment = [[UISegmentedControl alloc] initWithItems:@[@"iOS Green", @"iMessage Blue"]];
    NSInteger themeIdx = [ud integerForKey:kPrefBubbleTheme];
    self.bubbleSegment.selectedSegmentIndex = (themeIdx == 1) ? 1 : 0;

    float temp = [ud objectForKey:kPrefTemperature] ? [ud floatForKey:kPrefTemperature] : 0.7f;
    self.tempSlider = [[UISlider alloc] initWithFrame:CGRectMake(0, 0, 150, 30)];
    self.tempSlider.minimumValue = 0.0f;
    self.tempSlider.maximumValue = 1.5f;
    self.tempSlider.value = temp;
    [self.tempSlider addTarget:self action:@selector(sliderChanged:) forControlEvents:UIControlEventValueChanged];

    self.tempValueLabel = [[UILabel alloc] initWithFrame:CGRectMake(0, 0, 38, 24)];
    self.tempValueLabel.font = [UIFont monospacedDigitSystemFontOfSize:14.0 weight:UIFontWeightMedium];
    self.tempValueLabel.textColor = [UIColor darkGrayColor];
    self.tempValueLabel.textAlignment = NSTextAlignmentRight;
    self.tempValueLabel.text = [NSString stringWithFormat:@"%.1f", temp];
}

- (void)sliderChanged:(UISlider *)sender {
    self.tempValueLabel.text = [NSString stringWithFormat:@"%.1f", sender.value];
}

- (BOOL)textFieldShouldReturn:(UITextField *)textField {
    [textField resignFirstResponder];
    return YES;
}

- (void)saveAndDismiss {
    [self.view endEditing:YES];
    NSUserDefaults *ud = [NSUserDefaults standardUserDefaults];

    NSString *key = [self.apiKeyField.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]] ?: @"";
    NSString *base = [self.baseURLField.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
    if (base.length == 0) {
        base = @"https://openrouter.ai/api/v1";
    }
    NSString *sys = [self.systemPromptField.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]] ?: @"";

    [ud setObject:key forKey:kPrefApiKey];
    [ud setObject:base forKey:kPrefBaseURL];
    [ud setObject:sys forKey:kPrefSystemPrompt];
    [ud setInteger:self.bubbleSegment.selectedSegmentIndex forKey:kPrefBubbleTheme];
    [ud setFloat:self.tempSlider.value forKey:kPrefTemperature];
    [ud synchronize];

    if ([self.delegate respondsToSelector:@selector(settingsDidUpdate)]) {
        [self.delegate settingsDidUpdate];
    }
    [self dismissViewControllerAnimated:YES completion:nil];
}

- (NSInteger)numberOfSectionsInTableView:(UITableView *)tableView {
    return 3;
}

- (NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section {
    if (section == 0) return 3;
    if (section == 1) return 2;
    return 1;
}

- (NSString *)tableView:(UITableView *)tableView titleForHeaderInSection:(NSInteger)section {
    if (section == 0) return @"OpenRouter Configuration";
    if (section == 1) return @"Appearance & Model";
    return @"Conversation Data";
}

- (NSString *)tableView:(UITableView *)tableView titleForFooterInSection:(NSInteger)section {
    if (section == 0) {
        return @"Powered 100% by OpenRouter. Enter your OpenRouter API key (sk-or-v1-...) to chat directly from your iPad 2.";
    }
    return nil;
}

- (UITableViewCell *)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath {
    UITableViewCell *cell = [[UITableViewCell alloc] initWithStyle:UITableViewCellStyleDefault reuseIdentifier:nil];
    cell.selectionStyle = UITableViewCellSelectionStyleNone;

    if (indexPath.section == 0) {
        if (indexPath.row == 0) {
            cell.textLabel.text = @"API Key";
            cell.accessoryView = self.apiKeyField;
        } else if (indexPath.row == 1) {
            cell.textLabel.text = @"Base URL";
            cell.accessoryView = self.baseURLField;
        } else {
            cell.textLabel.text = @"System Prompt";
            cell.accessoryView = self.systemPromptField;
        }
    } else if (indexPath.section == 1) {
        if (indexPath.row == 0) {
            cell.textLabel.text = @"Bubble Tint";
            cell.accessoryView = self.bubbleSegment;
        } else {
            cell.textLabel.text = @"Temperature";
            UIView *wrap = [[UIView alloc] initWithFrame:CGRectMake(0, 0, 195, 32)];
            self.tempSlider.frame = CGRectMake(0, 1, 150, 30);
            self.tempValueLabel.frame = CGRectMake(154, 4, 40, 24);
            [wrap addSubview:self.tempSlider];
            [wrap addSubview:self.tempValueLabel];
            cell.accessoryView = wrap;
        }
    } else {
        cell.selectionStyle = UITableViewCellSelectionStyleDefault;
        cell.textLabel.text = @"Clear Chat History";
        cell.textLabel.textColor = [UIColor colorWithRed:0.82 green:0.15 blue:0.15 alpha:1.0];
        cell.textLabel.textAlignment = NSTextAlignmentCenter;
    }

    return cell;
}

- (void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)indexPath {
    [tableView deselectRowAtIndexPath:indexPath animated:YES];
    if (indexPath.section == 2 && indexPath.row == 0) {
        if ([self.delegate respondsToSelector:@selector(settingsDidRequestClearHistory)]) {
            [self.delegate settingsDidRequestClearHistory];
        }
        [self dismissViewControllerAnimated:YES completion:nil];
    }
}

@end
