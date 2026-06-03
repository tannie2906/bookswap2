package team.bham.service;

import java.util.List;
import javax.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import team.bham.domain.SwapRating;
import team.bham.domain.Swaplist;
import team.bham.domain.User;
import team.bham.domain.UserProfile;
import team.bham.domain.Wishlist;
import team.bham.repository.SwaplistRepository;
import team.bham.repository.UserProfileRepository;
import team.bham.repository.UserRepository;
import team.bham.repository.WishlistRepository;

@Service
@Transactional
public class UserProfileService {

    // Inject necessary repositories
    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;
    private final WishlistRepository wishlistRepository;
    private final SwaplistRepository swaplistRepository;

    public UserProfileService(
        UserProfileRepository userProfileRepository,
        UserRepository userRepository,
        WishlistRepository wishlistRepository,
        SwaplistRepository swaplistRepository
    ) {
        this.userProfileRepository = userProfileRepository;
        this.userRepository = userRepository;
        this.wishlistRepository = wishlistRepository;
        this.swaplistRepository = swaplistRepository;
    }

    public UserProfile updateUserProfile(Long userProfileId, UserProfile updatedProfile) {
        // Find the existing UserProfile entity
        UserProfile userProfile = userProfileRepository
            .findById(userProfileId)
            .orElseThrow(() -> new EntityNotFoundException("UserProfile not found with id: " + userProfileId));

        // Update the fields of the existing UserProfile with the values from the
        // updatedProfile
        userProfile.setUserName(updatedProfile.getUserName());
        userProfile.setEmailAddress(updatedProfile.getEmailAddress());
        userProfile.setLocation(updatedProfile.getLocation());
        userProfile.setTelephoneNumber(updatedProfile.getTelephoneNumber());
        // Update other fields as needed

        // Save the updated UserProfile
        return userProfileRepository.save(userProfile);
    }

    public void deleteUserProfileAndRelatedEntities(Long userProfileId) {
        UserProfile userProfile = userProfileRepository
            .findById(userProfileId)
            .orElseThrow(() -> new EntityNotFoundException("UserProfile not found with id: " + userProfileId));

        // Delete associated Wishlist
        Wishlist wishlist = userProfile.getWishlist();
        if (wishlist != null) {
            wishlistRepository.deleteById(wishlist.getId());
        }

        // Delete associated Swaplist
        Swaplist swaplist = userProfile.getSwaplist();
        if (swaplist != null) {
            swaplistRepository.deleteById(swaplist.getId());
        }

        // Delete User and UserProfile
        User user = userProfile.getUser();
        if (user != null) {
            userRepository.deleteById(user.getId());
        }
        // Related user book pairs are deleted via a different call
    }

    public void updateUserRatings(long userProfileId) {
        UserProfile userProfile = userProfileRepository
            .findById(userProfileId)
            .orElseThrow(() -> new EntityNotFoundException("UserProfile not found with id: " + userProfileId));

        List<SwapRating> userSwapRatings = userProfileRepository.findAllRelevantSwapRatings(userProfileId);

        float newUserRating = 0;
        float newBookRating = 0;
        int totalRatings = 0;

        for (SwapRating swapRating : userSwapRatings) {
            if (swapRating.getUserRating() != null && swapRating.getBookRating() != null) {
                newUserRating += swapRating.getUserRating();
                newBookRating += swapRating.getBookRating();
                totalRatings++;
            }
        }

        if (totalRatings == 0) {
            totalRatings = 1;
        }

        userProfile.setAverageUserRating(newUserRating / totalRatings);
        userProfile.setAverageBookRating(newBookRating / totalRatings);

        userProfileRepository.save(userProfile);
    }
}
