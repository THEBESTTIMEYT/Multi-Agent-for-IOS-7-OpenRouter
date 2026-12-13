#import "ModelPickerViewController.h"

@interface ModelPickerViewController () <UISearchBarDelegate>
@property (nonatomic, strong) NSArray<NSDictionary *> *allModels;
@property (nonatomic, strong) NSArray<NSDictionary *> *filteredModels;
@property (nonatomic, strong) UISearchBar *searchBar;
@property (nonatomic, strong) UIActivityIndicatorView *spinner;
@end

@implementation ModelPickerViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    self.title = @"OpenRouter Models";

    self.navigationItem.leftBarButtonItem = [[UIBarButtonItem alloc]
        initWithBarButtonSystemItem:UIBarButtonSystemItemRefresh
        target:self
        action:@selector(fetchModels)];

    self.navigationItem.rightBarButtonItem = [[UIBarButtonItem alloc]
        initWithBarButtonSystemItem:UIBarButtonSystemItemDone
        target:self
        action:@selector(dismissSelf)];

    self.searchBar = [[UISearchBar alloc] initWithFrame:CGRectMake(0, 0, self.view.bounds.size.width, 44)];
    self.searchBar.delegate = self;
    self.searchBar.placeholder = @"Search models (gpt, claude, llama)...";
    self.searchBar.autocapitalizationType = UITextAutocapitalizationTypeNone;
    self.searchBar.autocorrectionType = UITextAutocorrectionTypeNo;
    self.tableView.tableHeaderView = self.searchBar;

    self.spinner = [[UIActivityIndicatorView alloc] initWithActivityIndicatorStyle:UIActivityIndicatorViewStyleGray];
    self.spinner.center = CGPointMake(self.view.bounds.size.width / 2.0, 140.0);
    self.spinner.autoresizingMask = UIViewAutoresizingFlexibleLeftMargin | UIViewAutoresizingFlexibleRightMargin;
    [self.tableView addSubview:self.spinner];

    [self loadDefaultFallbackModels];
    [self fetchModels];
}

- (void)dismissSelf {
    [self dismissViewControllerAnimated:YES completion:nil];
}

- (void)loadDefaultFallbackModels {
    self.allModels = @[
        @{@"id": @"openai/gpt-4o-mini", @"name": @"OpenAI: GPT-4o Mini", @"context": @"128K"},
        @{@"id": @"openai/gpt-4o", @"name": @"OpenAI: GPT-4o", @"context": @"128K"},
        @{@"id": @"anthropic/claude-3.5-sonnet", @"name": @"Anthropic: Claude 3.5 Sonnet", @"context": @"200K"},
        @{@"id": @"google/gemini-2.0-flash-001", @"name": @"Google: Gemini 2.0 Flash", @"context": @"1M"},
        @{@"id": @"deepseek/deepseek-chat", @"name": @"DeepSeek: DeepSeek Chat", @"context": @"64K"},
        @{@"id": @"meta-llama/llama-3.3-70b-instruct:free", @"name": @"Meta: Llama 3.3 70B (Free)", @"context": @"128K"}
    ];
    [self applySearchFilter:self.searchBar.text];
}

- (void)fetchModels {
    NSString *base = self.apiBaseURL.length > 0 ? self.apiBaseURL : @"https://openrouter.ai/api/v1";
    if ([base hasSuffix:@"/"]) {
        base = [base substringToIndex:base.length - 1];
    }
    NSURL *url = [NSURL URLWithString:[base stringByAppendingString:@"/models"]];
    if (!url) return;

    NSMutableURLRequest *req = [NSMutableURLRequest requestWithURL:url];
    req.HTTPMethod = @"GET";
    req.timeoutInterval = 20.0;
    if (self.apiKey.length > 0) {
        [req setValue:[NSString stringWithFormat:@"Bearer %@", self.apiKey] forHTTPHeaderField:@"Authorization"];
    }

    [self.spinner startAnimating];

    NSURLSessionDataTask *task = [[NSURLSession sharedSession] dataTaskWithRequest:req completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            [self.spinner stopAnimating];
            if (error || !data) return;

            NSError *jsonError = nil;
            id json = [NSJSONSerialization JSONObjectWithData:data options:0 error:&jsonError];
            if (jsonError || ![json isKindOfClass:[NSDictionary class]]) return;

            NSArray *rawList = json[@"data"];
            if (![rawList isKindOfClass:[NSArray class]] || rawList.count == 0) return;

            NSMutableArray *parsed = [NSMutableArray arrayWithCapacity:rawList.count];
            for (id item in rawList) {
                if (![item isKindOfClass:[NSDictionary class]]) continue;
                NSString *mid = [item[@"id"] isKindOfClass:[NSString class]] ? item[@"id"] : @"";
                if (mid.length == 0) continue;
                NSString *mname = [item[@"name"] isKindOfClass:[NSString class]] ? item[@"name"] : mid;
                NSNumber *ctxNum = [item[@"context_length"] isKindOfClass:[NSNumber class]] ? item[@"context_length"] : @(8192);
                NSString *ctxLabel = [NSString stringWithFormat:@"%ldK", (long)(ctxNum.integerValue / 1000)];
                [parsed addObject:@{
                    @"id": mid,
                    @"name": mname,
                    @"context": ctxLabel
                }];
            }

            if (parsed.count > 0) {
                self.allModels = parsed;
                [self applySearchFilter:self.searchBar.text];
            }
        });
    }];
    [task resume];
}

- (void)applySearchFilter:(NSString *)query {
    NSString *trimmed = [[query ?: @"" stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]] lowercaseString];
    if (trimmed.length == 0) {
        self.filteredModels = self.allModels;
    } else {
        NSMutableArray *matches = [NSMutableArray array];
        for (NSDictionary *m in self.allModels) {
            NSString *mid = [m[@"id"] isKindOfClass:[NSString class]] ? m[@"id"] : @"";
            NSString *mname = [m[@"name"] isKindOfClass:[NSString class]] ? m[@"name"] : @"";
            BOOL matchID = [mid rangeOfString:trimmed options:NSCaseInsensitiveSearch].location != NSNotFound;
            BOOL matchName = [mname rangeOfString:trimmed options:NSCaseInsensitiveSearch].location != NSNotFound;
            if (matchID || matchName) {
                [matches addObject:m];
            }
        }
        self.filteredModels = matches;
    }
    [self.tableView reloadData];
}

- (void)searchBar:(UISearchBar *)searchBar textDidChange:(NSString *)searchText {
    [self applySearchFilter:searchText];
}

- (void)searchBarSearchButtonClicked:(UISearchBar *)searchBar {
    [searchBar resignFirstResponder];
}

- (NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section {
    return (NSInteger)self.filteredModels.count;
}

- (UITableViewCell *)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath {
    static NSString *cellId = @"ModelCell";
    UITableViewCell *cell = [tableView dequeueReusableCellWithIdentifier:cellId];
    if (!cell) {
        cell = [[UITableViewCell alloc] initWithStyle:UITableViewCellStyleSubtitle reuseIdentifier:cellId];
    }

    NSDictionary *item = self.filteredModels[(NSUInteger)indexPath.row];
    NSString *mid = item[@"id"];
    cell.textLabel.text = item[@"name"];
    cell.textLabel.font = [UIFont boldSystemFontOfSize:15.0];
    cell.detailTextLabel.text = [NSString stringWithFormat:@"%@  ·  %@ ctx", mid, item[@"context"]];
    cell.detailTextLabel.textColor = [UIColor darkGrayColor];
    cell.accessoryType = [mid isEqualToString:self.selectedModelId]
        ? UITableViewCellAccessoryCheckmark
        : UITableViewCellAccessoryNone;
    return cell;
}

- (void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)indexPath {
    [tableView deselectRowAtIndexPath:indexPath animated:YES];
    NSDictionary *item = self.filteredModels[(NSUInteger)indexPath.row];
    if ([self.delegate respondsToSelector:@selector(modelPickerDidSelectModelId:modelName:)]) {
        [self.delegate modelPickerDidSelectModelId:item[@"id"] modelName:item[@"name"]];
    }
    [self dismissViewControllerAnimated:YES completion:nil];
}

@end
